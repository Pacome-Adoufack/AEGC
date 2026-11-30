import { useCallback, useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { API_BASE_URL } from "../Url";
import { getAuthToken } from "../../utils/auth";
import {
    FILE_FIELDS,
    ILOVEPDF_URL,
    STATUS_LABELS,
    formatDate,
    formatSize,
    openProtectedFile,
} from "../../utils/fellowship";
import "../../styles/wp-components.css";
import "../../styles/wp-user.css";
import "../../styles/wp-submission.css";
import "../../styles/Bourse.css";

const MAX_MB = 10;

// Les statuts AREF réutilisent les couleurs des statuts de working paper.
const STYLE_OF = {
    soumis: "soumise",
    en_evaluation: "en_revision",
    complement_demande: "revision_requise",
    non_retenu: "rejetee",
    retenu: "acceptee",
};

// Section « Mes candidatures AREF » de la page Mes soumissions.
export default function MyFellowshipSection({ onLoaded, openConfirm }) {
    const token = getAuthToken();
    const location = useLocation();
    const [apps, setApps] = useState(null);
    const [editing, setEditing] = useState(null);
    const [flash, setFlash] = useState(
        location.state?.arefSubmitted
            ? location.state.emailSent
                ? "Candidature enregistrée. Un courriel de confirmation vous a été envoyé."
                : "Candidature enregistrée."
            : "",
    );
    const [error, setError] = useState("");

    const load = useCallback(() => {
        fetch(`${API_BASE_URL}/api/fellowship/my-applications`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => r.json())
            .then((d) => setApps(d.data || []))
            .catch(() => setApps([]));
    }, [token]);

    useEffect(() => { if (token) load(); }, [token, load]);

    // Prévient la page parente, qui affiche son message « rien soumis » seulement
    // si aucune candidature n'existe non plus.
    useEffect(() => { if (apps && onLoaded) onLoaded(apps.length); }, [apps, onLoaded]);

    const open = async (path) => {
        setError("");
        try { await openProtectedFile(path, token); } catch (e) { setError(e.message); }
    };

    const askWithdraw = (a) =>
        openConfirm({
            title: "Retirer ma candidature",
            message: ["retenu", "non_retenu"].includes(a.status)
                ? `Votre dossier PDF et votre date de naissance seront supprimés. La décision étant prise, l'AEGC conserve une trace : nom, institution, niveau d'études et résultat.`
                : `Votre candidature à « ${a.call?.title || "cet appel"} » et votre dossier PDF seront définitivement supprimés. Vous ne pourrez candidater à nouveau que si l'appel est encore ouvert.`,
            onConfirm: async () => {
                setError("");
                setFlash("");
                try {
                    const res = await fetch(`${API_BASE_URL}/api/fellowship/applications/${a._id}`, {
                        method: "DELETE",
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    const payload = await res.json().catch(() => ({}));
                    if (!res.ok) throw new Error(payload.error || "Suppression impossible");
                    setFlash("Candidature retirée.");
                    load();
                } catch (e) {
                    setError(e.message);
                }
            },
        });

    // Rien à montrer à qui n'a jamais candidaté : la page reste celle des working papers.
    if (apps === null || (apps.length === 0 && !flash)) return null;

    const canEdit = (a) =>
        a.status === "complement_demande" ||
        (a.status === "soumis" && a.call && new Date(a.call.deadline) >= new Date());

    return (
        <section style={{ marginTop: "3rem" }}>
            <div className="subs-page-header">
                <h1>Mes candidatures AREF</h1>
                <Link className="btn btn-secondary btn-small" to="/bourse?onglet=appels">Voir les appels</Link>
            </div>

            {flash && <p className="aref-error" style={{ background: "#d1fae5", color: "#065f46" }} role="status">{flash}</p>}
            {error && <p className="aref-error" role="alert">{error}</p>}

            <div className="submissions-grid">
                {apps.map((a) => (
                    <div key={a._id} className="submission-card">
                        <div className={`sub-card-accent accent-${STYLE_OF[a.status]}`} />
                        <div className="sub-card-inner">
                            <div className="submission-header">
                                <h3>{a.call?.title || "Appel AREF"}</h3>
                                <span className={`sub-status status-${STYLE_OF[a.status]}`}>{STATUS_LABELS[a.status]}</span>
                            </div>
                            <div className="submission-body">
                                <p className="sub-wp-name">{a.firstName} {a.lastName} · {a.institution}</p>
                                <p className="submission-date">Déposée le {formatDate(a.createdAt)}</p>
                                {a.adminMessage && (
                                    <p className="aref-modal-section" style={{ marginTop: "0.6rem" }}>
                                        <strong>Message de l&apos;AEGC :</strong> {a.adminMessage}
                                    </p>
                                )}
                            </div>
                            <div className="submission-footer">
                                {FILE_FIELDS.filter((f) => a.files?.[f.name]).map((f) => (
                                    <button key={f.name} className="btn btn-secondary btn-small" onClick={() => open(a.files[f.name].url)}>
                                        {f.label} ({formatSize(a.files[f.name].size)})
                                    </button>
                                ))}
                                {canEdit(a) && (
                                    <button className="btn btn-primary btn-small" onClick={() => setEditing(a)}>
                                        {a.status === "complement_demande" ? "Envoyer le complément" : "Modifier"}
                                    </button>
                                )}
                                <button className="btn btn-link btn-small" style={{ color: "#b91c1c" }} onClick={() => askWithdraw(a)}>
                                    Retirer ma candidature
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {editing && (
                <EditModal
                    app={editing}
                    token={token}
                    onClose={() => setEditing(null)}
                    onSaved={() => { setEditing(null); setFlash("Candidature mise à jour."); load(); }}
                />
            )}
        </section>
    );
}

function EditModal({ app, token, onClose, onSaved }) {
    const [form, setForm] = useState({
        birthDate: app.birthDate ? String(app.birthDate).slice(0, 10) : "",
        educationLevel: app.educationLevel,
        institution: app.institution,
    });
    const [files, setFiles] = useState({});
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);
    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    const pick = (name) => (e) => {
        const file = e.target.files[0];
        setError("");
        if (file && file.size > MAX_MB * 1024 * 1024) {
            setError(`« ${file.name} » dépasse ${MAX_MB} Mo.`);
            e.target.value = "";
            return;
        }
        setFiles((f) => ({ ...f, [name]: file || null }));
    };

    const submit = async (e) => {
        e.preventDefault();
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        FILE_FIELDS.forEach((f) => files[f.name] && fd.append(f.name, files[f.name]));
        setSending(true);
        setError("");
        try {
            const res = await fetch(`${API_BASE_URL}/api/fellowship/applications/${app._id}`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` },
                body: fd,
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(payload.error || "Enregistrement impossible");
            onSaved();
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="sub-modal-overlay" onClick={onClose}>
            <div className="sub-modal" onClick={(e) => e.stopPropagation()}>
                <div className="sub-modal-header">
                    <h2>{app.call?.title || "Ma candidature"}</h2>
                    <button className="sub-modal-close" onClick={onClose} aria-label="Fermer">×</button>
                </div>
                <div className="sub-modal-body">
                    {app.adminMessage && app.status === "complement_demande" && (
                        <div className="sub-modal-section">
                            <h3>Complément demandé</h3>
                            <p>{app.adminMessage}</p>
                        </div>
                    )}
                    <form className="aref-form" onSubmit={submit}>
                        {error && <div className="aref-error" role="alert">{error}</div>}
                        <p>Candidature au nom de <strong>{app.firstName} {app.lastName}</strong>.</p>
                        <div className="form-row">
                            <div className="form-group"><label>Date de naissance</label><input type="date" required value={form.birthDate} onChange={set("birthDate")} /></div>
                            <div className="form-group"><label>Niveau d&apos;études</label><input type="text" required value={form.educationLevel} onChange={set("educationLevel")} /></div>
                        </div>
                        <div className="form-group"><label>Institution</label><input type="text" required value={form.institution} onChange={set("institution")} /></div>
                        <p className="aref-hint">
                            Pour modifier votre dossier, déposez à nouveau un seul PDF regroupant les quatre pièces (CV, lettre de motivation, lettre de recommandation, note de projet), {MAX_MB} Mo max. Trop lourd ?{" "}
                            <a href={ILOVEPDF_URL} target="_blank" rel="noreferrer">ilovepdf</a>.
                        </p>
                        <div className="form-row">
                            {FILE_FIELDS.map((f) => (
                                <div key={f.name} className="form-group">
                                    <label>{f.label}</label>
                                    <input type="file" accept="application/pdf,.pdf" onChange={pick(f.name)} />
                                </div>
                            ))}
                        </div>
                        <div style={{ display: "flex", gap: "0.75rem" }}>
                            <button className="btn btn-primary" type="submit" disabled={sending}>{sending ? "Envoi…" : "Enregistrer"}</button>
                            <button className="btn btn-secondary" type="button" onClick={onClose}>Annuler</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
