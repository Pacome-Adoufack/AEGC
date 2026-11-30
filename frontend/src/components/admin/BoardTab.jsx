import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "../Url";
import { BOARD_SECTIONS, fetchBoard } from "../../utils/board";

const SECTION_LABELS = {
    president: "Présidence (en haut)",
    direction: "Direction (deuxième ligne)",
    poleFinance: "Pôle Finance et contrôle",
    poleCommunication: "Pôle Communication et projets",
    poleCouncil: "Pôle Conseil",
};

const EMPTY_FORM = { section: "poleCouncil", name: "", roleFr: "", roleEn: "", titleFr: "", titleEn: "", bio: "" };

export default function BoardTab({ token, setMessage, openConfirm }) {
    const [members, setMembers] = useState(null);
    const [loadError, setLoadError] = useState("");
    const [editing, setEditing] = useState(null); // null, "new" ou le membre modifié
    const [form, setForm] = useState(EMPTY_FORM);
    const [files, setFiles] = useState({ photo: null, cv: null });
    const [removed, setRemoved] = useState({ photo: false, cv: false });
    const [formError, setFormError] = useState("");
    const [busy, setBusy] = useState(false);

    const set = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }));

    const flash = (text) => {
        setMessage(text);
        setTimeout(() => setMessage(""), 4000);
    };

    const api = async (path, options = {}) => {
        const res = await fetch(`${API_BASE_URL}/api/admin/board-members${path}`, {
            ...options,
            headers: { Authorization: `Bearer ${token}`, ...options.headers },
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(payload.error || "Enregistrement impossible");
        return payload;
    };

    const load = useCallback(async () => {
        try {
            setMembers(await fetchBoard());
            setLoadError("");
        } catch (err) {
            setLoadError(err.message);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const open = (member) => {
        setEditing(member || "new");
        setForm(member ? Object.fromEntries(Object.keys(EMPTY_FORM).map((k) => [k, member[k] || ""])) : EMPTY_FORM);
        setFiles({ photo: null, cv: null });
        setRemoved({ photo: false, cv: false });
        setFormError("");
        window.scrollTo({ top: 0 });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const body = new FormData();
        Object.entries(form).forEach(([k, v]) => body.append(k, v));
        for (const kind of ["photo", "cv"]) {
            if (files[kind]) body.append(kind, files[kind]);
            else if (removed[kind]) body.append(`remove_${kind}`, "true");
        }
        setBusy(true);
        setFormError("");
        try {
            const isNew = editing === "new";
            await api(isNew ? "" : `/${editing._id}`, { method: isNew ? "POST" : "PUT", body });
            flash(isNew ? "Membre ajouté" : "Membre mis à jour");
            setEditing(null);
            load();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setBusy(false);
        }
    };

    // Échange un membre avec son voisin dans le même emplacement.
    const move = async (member, step) => {
        const group = members.filter((m) => m.section === member.section);
        const other = group[group.indexOf(member) + step];
        if (!other) return;
        const ids = members.map((m) => (m === member ? other._id : m === other ? member._id : m._id));
        setBusy(true);
        try {
            await api("/order", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ids }),
            });
            await load();
        } catch (err) {
            flash(`Erreur: ${err.message}`);
        } finally {
            setBusy(false);
        }
    };

    const askDelete = (member) =>
        openConfirm({
            title: "Retirer ce membre",
            message: `Supprimer ${member.name} de l'organigramme ? Sa photo et son CV seront aussi effacés.`,
            onConfirm: async () => {
                try {
                    await api(`/${member._id}`, { method: "DELETE" });
                    flash("Membre supprimé");
                    if (editing?._id === member._id) setEditing(null);
                    load();
                } catch (err) {
                    flash(`Erreur: ${err.message}`);
                }
            },
        });

    const fileField = (kind, label, accept) => {
        const current = editing !== "new" && editing?.[kind];
        return (
            <div>
                <label htmlFor={`board-${kind}`}>{label}</label>
                <input
                    id={`board-${kind}`}
                    type="file"
                    accept={accept}
                    onChange={(e) => setFiles((p) => ({ ...p, [kind]: e.target.files[0] || null }))}
                />
                {current && !files[kind] && (
                    <label className="visibility-toggle">
                        <input
                            type="checkbox"
                            checked={removed[kind]}
                            onChange={(e) => setRemoved((p) => ({ ...p, [kind]: e.target.checked }))}
                        />
                        <span>
                            Retirer le fichier actuel (<a href={current} target="_blank" rel="noreferrer">voir</a>)
                        </span>
                    </label>
                )}
            </div>
        );
    };

    const textField = (field, label, { required, placeholder } = {}) => (
        <div>
            <label htmlFor={`board-${field}`}>{label}</label>
            <input id={`board-${field}`} type="text" value={form[field]} onChange={set(field)} required={required} placeholder={placeholder} />
        </div>
    );

    return (
        <div className="announcements-section">
            <div className="announcements-section-header">
                <div>
                    <h2>Organigramme</h2>
                    <p className="announcements-section-subtitle">
                        Les membres du bureau affichés sur la page <a href="/organigrame">Organigramme</a>.
                    </p>
                </div>
                {members && (
                    <button className="btn-create-announcement" onClick={() => (editing ? setEditing(null) : open(null))}>
                        {editing ? "Annuler" : "+ Ajouter un membre"}
                    </button>
                )}
            </div>

            {loadError && <div className="ann-form-error" role="alert">{loadError}</div>}

            {editing && (
                <form className="announcements-form" onSubmit={handleSubmit}>
                    <h3>{editing === "new" ? "Nouveau membre" : `Modifier ${editing.name}`}</h3>
                    {formError && <div className="ann-form-error" role="alert">{formError}</div>}

                    <div className="announcements-grid-2">
                        {textField("name", "Nom complet", { required: true })}
                        <div>
                            <label htmlFor="board-section">Emplacement dans l&apos;organigramme</label>
                            <select id="board-section" value={form.section} onChange={set("section")}>
                                {BOARD_SECTIONS.map((s) => <option key={s} value={s}>{SECTION_LABELS[s]}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="announcements-grid-2">
                        {textField("roleFr", "Fonction", { required: true, placeholder: "Trésorière" })}
                        {textField("roleEn", "Fonction en anglais (facultatif)", { placeholder: "Treasurer" })}
                    </div>
                    <div className="announcements-grid-2">
                        {textField("titleFr", "Titre ou diplôme", { placeholder: "PhD en économie" })}
                        {textField("titleEn", "Titre en anglais (facultatif)", { placeholder: "PhD in Economics" })}
                    </div>

                    <label htmlFor="board-bio">Biographie (une ligne = un paragraphe, **gras** possible)</label>
                    <textarea id="board-bio" rows="8" maxLength={8000} value={form.bio} onChange={set("bio")} />

                    <div className="announcements-grid-2">
                        {fileField("photo", "Photo (JPG, PNG ou WEBP)", "image/jpeg,image/png,image/webp")}
                        {fileField("cv", "CV (PDF)", "application/pdf")}
                    </div>

                    <div className="announcements-actions">
                        <button type="button" className="btn-cancel" onClick={() => setEditing(null)}>Annuler</button>
                        <button type="submit" className="btn-confirm" disabled={busy}>
                            {busy ? "Enregistrement…" : "Enregistrer"}
                        </button>
                    </div>
                </form>
            )}

            {members === null ? (
                !loadError && <div className="announcements-empty">Chargement…</div>
            ) : members.length === 0 ? (
                <div className="announcements-empty">
                    Aucun membre enregistré : la page publique affiche la liste d&apos;origine du site.
                </div>
            ) : (
                BOARD_SECTIONS.map((section) => {
                    const group = members.filter((m) => m.section === section);
                    if (!group.length) return null;
                    return (
                        <div key={section} className="awards-admin-year">
                            <h3>{SECTION_LABELS[section]}</h3>
                            {group.map((member, index) => (
                                <div key={member._id} className="awards-admin-row">
                                    {member.photo ? (
                                        <img className="board-admin-photo" src={member.photo} alt="" />
                                    ) : (
                                        <span className="board-admin-photo" aria-hidden="true">—</span>
                                    )}
                                    <div className="awards-admin-info">
                                        <strong>{member.name}</strong>
                                        <span>{member.roleFr}</span>
                                    </div>
                                    <div className="awards-admin-actions">
                                        <button className="btn-cancel" onClick={() => move(member, -1)} disabled={busy || index === 0} aria-label={`Monter ${member.name}`}>↑</button>
                                        <button className="btn-cancel" onClick={() => move(member, 1)} disabled={busy || index === group.length - 1} aria-label={`Descendre ${member.name}`}>↓</button>
                                        <button className="btn-cancel" onClick={() => open(member)}>Modifier</button>
                                        <button className="btn-delete" onClick={() => askDelete(member)}>Supprimer</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    );
                })
            )}
        </div>
    );
}
