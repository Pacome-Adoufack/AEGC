import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "../Url";
import { activityStart, formatActivityDate, yaoundeTime } from "../../utils/activityDate";

const EMPTY_PERSON = { name: "", subtitle: "" };
const EMPTY_FORM = {
    name: "",
    description: "",
    date: "",
    timeParis: "",
    timeYaounde: "",
    location: "En ligne via Zoom",
    moderators: [{ ...EMPTY_PERSON }],
    participants: [{ ...EMPTY_PERSON }],
};

const cleanPeople = (list) => list.map((p) => ({ name: p.name.trim(), subtitle: p.subtitle.trim() })).filter((p) => p.name);

export default function WebinarsTab({ token, setMessage, openConfirm }) {
    const [webinars, setWebinars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [yaoundeEdited, setYaoundeEdited] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");

    const auth = { Authorization: `Bearer ${token}` };

    const load = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/activities`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Chargement impossible");
            setWebinars(data);
        } catch (err) {
            setMessage(`Erreur: ${err.message}`);
        } finally {
            setLoading(false);
        }
    }, [setMessage]);

    useEffect(() => { load(); }, [load]);

    // L'heure de Yaoundé suit celle de Paris tant qu'on ne l'a pas saisie soi-même.
    const update = (patch) =>
        setForm((prev) => {
            const next = { ...prev, ...patch };
            if (!yaoundeEdited && ("date" in patch || "timeParis" in patch)) {
                next.timeYaounde = yaoundeTime(next.date, next.timeParis) || next.timeYaounde;
            }
            return next;
        });
    const set = (field) => (e) => update({ [field]: e.target.value });

    const setPerson = (key, index, field) => (e) =>
        setForm((p) => ({ ...p, [key]: p[key].map((x, i) => (i === index ? { ...x, [field]: e.target.value } : x)) }));
    const addPerson = (key) => setForm((p) => ({ ...p, [key]: [...p[key], { ...EMPTY_PERSON }] }));
    const removePerson = (key, index) => setForm((p) => ({ ...p, [key]: p[key].filter((_, i) => i !== index) }));

    const withOneRow = (list) => (list?.length ? list.map((x) => ({ name: x.name || "", subtitle: x.subtitle || "" })) : [{ ...EMPTY_PERSON }]);

    const open = (webinar, { duplicate = false } = {}) => {
        setForm({
            name: webinar.name || "",
            description: webinar.description || "",
            date: duplicate ? "" : /^\d{4}-\d{2}-\d{2}$/.test(webinar.date) ? webinar.date : "",
            timeParis: webinar.timeParis || "",
            timeYaounde: webinar.timeYaounde || "",
            location: webinar.location || "",
            moderators: withOneRow(webinar.moderators),
            participants: withOneRow(webinar.participants),
        });
        setYaoundeEdited(true);
        setEditingId(duplicate ? null : webinar._id);
        setFormError("");
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const startNew = () => {
        setForm(EMPTY_FORM);
        setYaoundeEdited(false);
        setEditingId(null);
        setFormError("");
        setShowForm((v) => !v);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.date || !form.timeParis || !form.timeYaounde) {
            setFormError("Le titre, la date et les heures (Paris et Yaoundé) sont requis");
            return;
        }
        setSubmitting(true);
        setFormError("");
        try {
            const res = await fetch(`${API_BASE_URL}/api/activities${editingId ? `/${editingId}` : ""}`, {
                method: editingId ? "PUT" : "POST",
                headers: { "Content-Type": "application/json", ...auth },
                body: JSON.stringify({
                    name: form.name.trim(),
                    description: form.description.trim(),
                    date: form.date,
                    timeParis: form.timeParis,
                    timeYaounde: form.timeYaounde,
                    location: form.location.trim(),
                    moderators: cleanPeople(form.moderators),
                    participants: cleanPeople(form.participants),
                }),
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(payload.message || payload.error || "Enregistrement impossible");
            setMessage(editingId ? "Webinaire mis à jour" : "Webinaire enregistré");
            setShowForm(false);
            setEditingId(null);
            load();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSubmitting(false);
            setTimeout(() => setMessage(""), 3000);
        }
    };

    const askDelete = (webinar) =>
        openConfirm({
            title: "Supprimer ce webinaire",
            message: `Supprimer « ${webinar.name} » ? Les réservations déjà faites resteront sans webinaire associé.`,
            onConfirm: async () => {
                try {
                    const res = await fetch(`${API_BASE_URL}/api/activities/${webinar._id}`, { method: "DELETE", headers: auth });
                    const payload = await res.json().catch(() => ({}));
                    if (!res.ok) throw new Error(payload.message || payload.error || "Suppression impossible");
                    setMessage("Webinaire supprimé");
                    load();
                } catch (err) {
                    setMessage(`Erreur: ${err.message}`);
                }
                setTimeout(() => setMessage(""), 3000);
            },
        });

    // À venir d'abord (le plus proche en tête), puis les passés, du plus récent au plus ancien.
    const now = new Date();
    const start = (w) => activityStart(w).getTime();
    const sorted = [...webinars].sort((a, b) => {
        const [sa, sb] = [start(a), start(b)];
        const [fa, fb] = [sa >= now, sb >= now];
        if (fa !== fb) return fa ? -1 : 1;
        return fa ? sa - sb : sb - sa;
    });

    const peopleFields = (key, label) => (
        <div>
            <label>{label}</label>
            {form[key].map((p, i) => (
                <div key={i} className="announcements-grid-2" style={{ marginBottom: "0.5rem" }}>
                    <input type="text" placeholder="Nom" value={p.name} onChange={setPerson(key, i, "name")} />
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                        <input type="text" placeholder="Titre / fonction" value={p.subtitle} onChange={setPerson(key, i, "subtitle")} style={{ flex: 1 }} />
                        {form[key].length > 1 && (
                            <button type="button" className="btn-cancel" aria-label="Retirer" onClick={() => removePerson(key, i)}>✕</button>
                        )}
                    </div>
                </div>
            ))}
            <button type="button" className="btn-cancel" onClick={() => addPerson(key)}>+ Ajouter</button>
        </div>
    );

    return (
        <div className="announcements-section">
            <div className="announcements-section-header">
                <div>
                    <h2>Webinaires</h2>
                    <p className="announcements-section-subtitle">
                        {webinars.length} webinaire{webinars.length !== 1 ? "s" : ""} enregistré{webinars.length !== 1 ? "s" : ""}
                    </p>
                </div>
                <button className="btn-create-announcement" onClick={startNew}>
                    {showForm && !editingId ? "Annuler" : "+ Programmer un webinaire"}
                </button>
            </div>

            {showForm && (
                <form className="announcements-form" onSubmit={handleSubmit}>
                    <h3>{editingId ? "Modifier le webinaire" : "Nouveau webinaire"}</h3>

                    {formError && <div className="ann-form-error">{formError}</div>}

                    <label>Titre</label>
                    <input type="text" value={form.name} onChange={set("name")} required />

                    <label>Description</label>
                    <textarea rows="3" value={form.description} onChange={set("description")} />

                    <div className="announcements-grid-2">
                        <div>
                            <label>Date</label>
                            <input type="date" value={form.date} onChange={set("date")} required />
                        </div>
                        <div>
                            <label>Lieu</label>
                            <input type="text" value={form.location} onChange={set("location")} />
                        </div>
                    </div>

                    <div className="announcements-grid-2">
                        <div>
                            <label>Heure à Paris</label>
                            <input type="time" value={form.timeParis} onChange={set("timeParis")} required />
                        </div>
                        <div>
                            <label>Heure à Yaoundé</label>
                            <input
                                type="time"
                                value={form.timeYaounde}
                                onChange={(e) => { setYaoundeEdited(true); update({ timeYaounde: e.target.value }); }}
                                required
                            />
                        </div>
                    </div>

                    {peopleFields("moderators", "Modérateurs")}
                    {peopleFields("participants", "Intervenants")}

                    <div className="announcements-actions">
                        <button type="button" className="btn-cancel" onClick={() => { setShowForm(false); setEditingId(null); }}>Annuler</button>
                        <button type="submit" className="btn-confirm" disabled={submitting}>
                            {submitting ? "Enregistrement…" : "Enregistrer"}
                        </button>
                    </div>
                </form>
            )}

            {loading ? (
                <div className="announcements-empty">Chargement…</div>
            ) : sorted.length === 0 ? (
                <div className="announcements-empty">Aucun webinaire programmé.</div>
            ) : (
                <div className="awards-admin-year">
                    {sorted.map((w) => {
                        const upcoming = start(w) >= now;
                        return (
                            <div key={w._id} className="awards-admin-row">
                                <div className="awards-admin-info">
                                    <strong>{w.name}</strong>
                                    <span>{formatActivityDate(w.date)} · {w.timeParis} Paris / {w.timeYaounde} Yaoundé</span>
                                </div>
                                <span className={`award-state-chip ${upcoming ? "on" : "off"}`}>{upcoming ? "À venir" : "Passé"}</span>
                                <div className="awards-admin-actions">
                                    <button className="btn-cancel" onClick={() => open(w, { duplicate: true })}>Dupliquer</button>
                                    <button className="btn-cancel" onClick={() => open(w)}>Modifier</button>
                                    <button className="btn-delete" onClick={() => askDelete(w)}>Supprimer</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
