import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "../Url";
import { useBusy } from "../../utils/useBusy";
import {
    CALL_STATE_LABELS,
    FILE_FIELDS,
    STATUS_LABELS,
    STATUS_OPTIONS,
    formatDate,
    formatSize,
    openProtectedFile,
} from "../../utils/fellowship";
import "../../styles/fellowship.css";

const EMPTY = {
    title: "",
    cohortYear: new Date().getFullYear(),
    fellowDescription: "",
    themes: "",
    opensAt: "",
    deadline: "",
    maxPages: 10,
    contactEmail: "info@aegc-web.org",
    isPublished: false,
};

const TEXT_FIELDS = [
    ["fellowDescription", "Description du fellow"],
    ["themes", "Thèmes prioritaires de cet appel (facultatif)"],
];

const toInputDate = (v) => (v ? String(v).slice(0, 10) : "");

// Photo de profil du candidat : servie avec le jeton de l'admin, jamais en lien public.
function ApplicantPhoto({ applicationId, token, initials }) {
    const [url, setUrl] = useState(null);
    useEffect(() => {
        let objectUrl = null;
        let cancelled = false;
        fetch(`${API_BASE_URL}/api/admin/fellowship/applications/${applicationId}/photo`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((r) => (r.ok ? r.blob() : null))
            .then((blob) => {
                if (!blob || cancelled) return;
                objectUrl = URL.createObjectURL(blob);
                setUrl(objectUrl);
            })
            .catch(() => {});
        return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
    }, [applicationId, token]);

    return (
        <span className="fw-photo" aria-hidden="true">
            {url ? <img src={url} alt="" /> : initials.toUpperCase()}
        </span>
    );
}

export default function FellowshipTab({ token, setMessage, openConfirm }) {
    const [calls, setCalls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY);
    const [pdf, setPdf] = useState(null);
    const [removePdf, setRemovePdf] = useState(false);
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [viewing, setViewing] = useState(null); // appel dont on évalue les candidatures

    const headers = { Authorization: `Bearer ${token}` };
    const flash = (msg) => { setMessage(msg); setTimeout(() => setMessage(""), 3000); };

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/admin/fellowship/calls`, { headers });
            const data = await res.json();
            if (data.success) setCalls(data.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    useEffect(() => { load(); }, [load]);

    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

    const reset = () => {
        setForm(EMPTY); setPdf(null); setRemovePdf(false); setEditingId(null); setFormError("");
    };

    const startEdit = (c) => {
        setForm({
            title: c.title, cohortYear: c.cohortYear,
            fellowDescription: c.fellowDescription || "",
            themes: c.themes || "", opensAt: toInputDate(c.opensAt), deadline: toInputDate(c.deadline),
            maxPages: c.maxPages || 8, contactEmail: c.contactEmail || "", isPublished: !!c.isPublished,
            _hasPdf: !!c.conditionsUrl, _pdfName: c.conditionsName,
        });
        setPdf(null); setRemovePdf(false); setFormError(""); setEditingId(c._id); setShowForm(true);
    };

    const submit = async (e) => {
        e.preventDefault();
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => { if (!k.startsWith("_")) fd.append(k, v); });
        if (pdf) fd.append("conditionsPdf", pdf);
        if (removePdf) fd.append("removeConditionsPdf", "true");
        setSubmitting(true);
        setFormError("");
        try {
            const res = await fetch(
                editingId ? `${API_BASE_URL}/api/admin/fellowship/calls/${editingId}` : `${API_BASE_URL}/api/admin/fellowship/calls`,
                { method: editingId ? "PUT" : "POST", headers, body: fd },
            );
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(payload.error || "Enregistrement impossible");
            flash(editingId ? "Appel mis à jour" : "Appel créé");
            setShowForm(false); reset(); load();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const togglePublish = async (c) => {
        const fd = new FormData();
        Object.entries({
            title: c.title, cohortYear: c.cohortYear, fellowDescription: c.fellowDescription || "",
            themes: c.themes || "", opensAt: toInputDate(c.opensAt), deadline: toInputDate(c.deadline),
            maxPages: c.maxPages || 8, contactEmail: c.contactEmail || "", isPublished: !c.isPublished,
        }).forEach(([k, v]) => fd.append(k, v));
        try {
            const res = await fetch(`${API_BASE_URL}/api/admin/fellowship/calls/${c._id}`, { method: "PUT", headers, body: fd });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(payload.error || "Mise à jour impossible");
            flash(c.isPublished ? "Appel dépublié" : "Appel publié");
            load();
        } catch (err) { flash(`Erreur : ${err.message}`); }
    };

    const askDelete = (c) =>
        openConfirm({
            title: "Supprimer cet appel",
            message: `Supprimer « ${c.title} » ? Impossible s'il a déjà des candidatures.`,
            onConfirm: async () => {
                try {
                    const res = await fetch(`${API_BASE_URL}/api/admin/fellowship/calls/${c._id}`, { method: "DELETE", headers });
                    const payload = await res.json().catch(() => ({}));
                    if (!res.ok) throw new Error(payload.error || "Suppression impossible");
                    flash("Appel supprimé"); load();
                } catch (err) { flash(`Erreur : ${err.message}`); }
            },
        });

    if (viewing) {
        return <Applications call={viewing} token={token} flash={flash} openConfirm={openConfirm} onBack={() => { setViewing(null); load(); }} />;
    }

    return (
        <div className="announcements-section">
            <div className="announcements-section-header">
                <div>
                    <h2>Bourses AREF</h2>
                    <p className="announcements-section-subtitle">
                        {calls.length} appel{calls.length !== 1 ? "s" : ""} · l&apos;admin évalue les candidatures
                    </p>
                </div>
                <button className="btn-create-announcement" onClick={() => { reset(); setShowForm((v) => !v); }}>
                    {showForm ? "Annuler" : "+ Nouvel appel"}
                </button>
            </div>

            {showForm && (
                <form className="announcements-form fw-form" onSubmit={submit}>
                    <h3>{editingId ? "Modifier l'appel" : "Nouvel appel à candidatures"}</h3>
                    {formError && <div className="ann-form-error">{formError}</div>}

                    <div className="announcements-grid-2">
                        <div><label>Titre</label><input type="text" value={form.title} onChange={set("title")} required /></div>
                        <div><label>Année de cohorte</label><input type="text" inputMode="numeric" value={form.cohortYear} onChange={set("cohortYear")} required /></div>
                    </div>
                    <div className="announcements-grid-2">
                        <div><label>Ouverture des candidatures</label><input type="date" value={form.opensAt} onChange={set("opensAt")} required /></div>
                        <div><label>Date de clôture (incluse)</label><input type="date" value={form.deadline} onChange={set("deadline")} required /></div>
                    </div>
                    {TEXT_FIELDS.map(([key, label]) => (
                        <div key={key}>
                            <label>{label}</label>
                            <textarea rows={key === "themes" ? 2 : 4} value={form[key]} onChange={set(key)} />
                        </div>
                    ))}
                    <div className="announcements-grid-2">
                        <div><label>Pages maximum du dossier</label><input type="text" inputMode="numeric" value={form.maxPages} onChange={set("maxPages")} /></div>
                        <div><label>Courriel de contact</label><input type="text" value={form.contactEmail} onChange={set("contactEmail")} /></div>
                    </div>
                    <label>PDF des conditions (facultatif)</label>
                    <input type="file" accept="application/pdf" onChange={(e) => setPdf(e.target.files[0] || null)} />
                    {editingId && form._hasPdf && !pdf && (
                        <label className="visibility-toggle">
                            <input type="checkbox" checked={removePdf} onChange={(e) => setRemovePdf(e.target.checked)} />
                            <span>Retirer le PDF actuel ({form._pdfName})</span>
                        </label>
                    )}
                    <div className="announcements-checkboxes">
                        <label className="visibility-toggle">
                            <input type="checkbox" checked={form.isPublished} onChange={set("isPublished")} />
                            <span>Publié sur le site — décoché, l&apos;appel reste en brouillon</span>
                        </label>
                    </div>
                    <div className="announcements-actions">
                        <button type="button" className="btn-cancel" onClick={() => { setShowForm(false); reset(); }}>Annuler</button>
                        <button type="submit" className="btn-confirm" disabled={submitting}>{submitting ? "Enregistrement…" : "Enregistrer"}</button>
                    </div>
                </form>
            )}

            {loading ? (
                <div className="announcements-empty">Chargement…</div>
            ) : calls.length === 0 ? (
                <div className="announcements-empty">Aucun appel. Créez le premier avec « Nouvel appel ».</div>
            ) : (
                calls.map((c) => (
                    <div key={c._id} className="awards-admin-row">
                        <div className="awards-admin-info">
                            <strong>{c.title}</strong>
                            <span>
                                Cohorte {c.cohortYear} · {formatDate(c.opensAt)} → {formatDate(c.deadline)} · {c.applicationsCount || 0} candidature{c.applicationsCount > 1 ? "s" : ""}
                            </span>
                        </div>
                        <span className={`award-state-chip ${c.state === "brouillon" ? "off" : "on"}`}>{CALL_STATE_LABELS[c.state]}</span>
                        <div className="awards-admin-actions">
                            <button className="btn-confirm" onClick={() => setViewing(c)}>Candidatures</button>
                            <button className="btn-cancel" onClick={() => togglePublish(c)}>{c.isPublished ? "Dépublier" : "Publier"}</button>
                            <button className="btn-cancel" onClick={() => startEdit(c)}>Modifier</button>
                            <button className="btn-delete" onClick={() => askDelete(c)}>Supprimer</button>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

function Applications({ call, token, flash, openConfirm, onBack }) {
    const [saving, runSave] = useBusy();
    const [apps, setApps] = useState(null);
    const [filter, setFilter] = useState("");
    const [openId, setOpenId] = useState(null);
    const [draft, setDraft] = useState({ status: "en_evaluation", message: "" });
    const headers = { Authorization: `Bearer ${token}` };

    const load = useCallback(() => {
        fetch(`${API_BASE_URL}/api/admin/fellowship/calls/${call._id}/applications`, { headers })
            .then((r) => r.json())
            .then((d) => setApps(d.data || []))
            .catch(() => setApps([]));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [call._id, token]);

    useEffect(() => { load(); }, [load]);

    const viewFile = async (url) => {
        try { await openProtectedFile(url, token); } catch (e) { flash(`Erreur : ${e.message}`); }
    };

    const select = (a) => {
        setOpenId(openId === a._id ? null : a._id);
        setDraft({ status: a.status, message: a.adminMessage || "" });
    };

    const saveStatus = async (a) => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/admin/fellowship/applications/${a._id}/status`, {
                method: "PUT",
                headers: { ...headers, "Content-Type": "application/json" },
                body: JSON.stringify(draft),
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(payload.error || "Mise à jour impossible");
            flash("Statut mis à jour");
            setOpenId(null);
            load();
        } catch (e) { flash(`Erreur : ${e.message}`); }
    };

    const askDelete = (a) =>
        openConfirm({
            title: "Supprimer cette candidature",
            message: `La candidature de ${a.firstName} ${a.lastName} et son dossier PDF seront définitivement supprimés. Le candidat n'est pas prévenu.`,
            onConfirm: async () => {
                try {
                    const res = await fetch(`${API_BASE_URL}/api/admin/fellowship/applications/${a._id}`, { method: "DELETE", headers });
                    const payload = await res.json().catch(() => ({}));
                    if (!res.ok) throw new Error(payload.error || "Suppression impossible");
                    flash("Candidature supprimée");
                    load();
                } catch (e) { flash(`Erreur : ${e.message}`); }
            },
        });

    const shown = (apps || []).filter((a) => !filter || a.status === filter);

    return (
        <div className="announcements-section fw-form">
            <button className="btn-cancel" onClick={onBack}>← Retour aux appels</button>
            <h2 style={{ marginTop: 12 }}>{call.title}</h2>
            <p className="announcements-section-subtitle">
                {apps ? apps.length : "…"} candidature{apps && apps.length > 1 ? "s" : ""}
            </p>
            <label>Filtrer par statut</label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: 260 }}>
                <option value="">Tous</option>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>

            {apps === null && <div className="announcements-empty">Chargement…</div>}
            {apps && shown.length === 0 && <div className="announcements-empty">Aucune candidature.</div>}

            {shown.map((a) => (
                <div key={a._id} className="fw-card" style={{ marginTop: 12 }}>
                    {!a.withdrawnAt && (
                        <ApplicantPhoto applicationId={a._id} token={token} initials={`${a.firstName?.[0] || ""}${a.lastName?.[0] || ""}`} />
                    )}
                    <span className={`fw-chip ${a.status}`}>{STATUS_LABELS[a.status]}</span>
                    <h2>{a.firstName} {a.lastName}</h2>
                    <p className="fw-meta">
                        {a.withdrawnAt
                            ? `Retirée par le candidat le ${formatDate(a.withdrawnAt)} (trace conservée) · `
                            : `${a.applicant?.email || ""} · né(e) le ${formatDate(a.birthDate)} · `}
                        {a.educationLevel} · {a.institution} · reçue le {formatDate(a.createdAt)}
                    </p>
                    <div className="fw-files">
                        {FILE_FIELDS.filter((f) => a.files?.[f.name]).map((f) => (
                            <button key={f.name} type="button" className="fw-linkbtn" onClick={() => viewFile(a.files[f.name].url)}>
                                {f.label} ({formatSize(a.files[f.name].size)})
                            </button>
                        ))}
                    </div>
                    <div className="fw-actions">
                        {!a.withdrawnAt && (
                            <button className="fw-btn secondary" onClick={() => select(a)}>{openId === a._id ? "Fermer" : "Évaluer / changer le statut"}</button>
                        )}
                        <button type="button" className="btn-delete" onClick={() => askDelete(a)}>Supprimer</button>
                    </div>
                    {openId === a._id && (
                        <div>
                            <label>Statut</label>
                            <select value={draft.status} onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}>
                                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                            </select>
                            <label>Message au candidat {draft.status === "complement_demande" ? "(obligatoire : précisez le complément)" : "(facultatif)"}</label>
                            <textarea rows={3} value={draft.message} onChange={(e) => setDraft((d) => ({ ...d, message: e.target.value }))} />
                            <p className="fw-hint">Le message est visible par le candidat dans « Mes candidatures ». Le candidat reçoit un courriel quand vous changez le statut ou ce message.</p>
                            <div className="fw-actions">
                                <button className="fw-btn" disabled={saving} onClick={() => runSave(() => saveStatus(a))}>Enregistrer</button>
                            </div>
                        </div>
                    )}
                    {a.statusHistory?.length > 1 && (
                        <ul className="fw-history">
                            {a.statusHistory.map((h, i) => (
                                <li key={i}>
                                    {formatDate(h.at)} — {STATUS_LABELS[h.status]}{h.message ? ` : ${h.message}` : ""}
                                    {h.by?.firstName ? ` (${h.by.firstName})` : ""}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ))}
        </div>
    );
}
