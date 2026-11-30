import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../Url";
import { getAuthToken } from "../../utils/auth";
import { fetchAvatarUrl } from "../../utils/avatar";
import {
    CALL_STATE_LABELS,
    FILE_FIELDS,
    DOSSIER_CONTENT,
    ILOVEPDF_URL,
    formatDate,
} from "../../utils/fellowship";
import "../../styles/wp-components.css";
import "../../styles/wp-user.css";
import "../../styles/wp-submission.css";

const SECTIONS = [
    ["fellowDescription", "Le fellow recherché"],
    ["themes", "Thèmes"],
];

// Section « Appels à candidatures AREF » de la page Bourse.
// Les cartes reprennent celles des bourses ; le détail et le formulaire s'ouvrent
// dans la même fenêtre modale que le détail d'une soumission de working paper.
export default function FellowshipCalls() {
    const [calls, setCalls] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedId = searchParams.get("appel");

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/fellowship/calls`)
            .then((r) => r.json())
            .then((d) => setCalls(d.data || []))
            .catch(() => setCalls([]));
    }, []);

    const selected = calls?.find((c) => c._id === selectedId) || null;
    const open = (id) => setSearchParams({ onglet: "appels", appel: id });
    const close = () => setSearchParams({ onglet: "appels" });

    return (
        <section id="aref">
            {calls === null && <div className="loading">Chargement…</div>}
            {calls && calls.length === 0 && (
                <div className="no-wp"><p>Aucun appel à candidatures n&apos;est ouvert pour le moment.</p></div>
            )}

            {calls && calls.length > 0 && (
                <div className="wp-grid">
                    {calls.map((c) => {
                        const isOpen = c.state === "ouvert";
                        const description = c.fellowDescription || "";
                        return (
                            <div key={c._id} className="wp-card">
                                <div className={`wp-card-accent${isOpen ? "" : " closed-accent"}`} />
                                <div className="wp-card-inner">
                                    <div className="wp-card-header">
                                        <div>
                                            <h2>{c.title}</h2>
                                            <p className="wp-subtitle">Cohorte {c.cohortYear}</p>
                                        </div>
                                        <span className={`wp-status ${isOpen ? "open" : "closed"}`}>{CALL_STATE_LABELS[c.state]}</span>
                                    </div>

                                    <div className="wp-card-body">
                                        {description && (
                                            <p className="wp-description">
                                                {description.slice(0, 180)}{description.length > 180 ? "…" : ""}
                                            </p>
                                        )}
                                        <div className="wp-meta">
                                            <div className="wp-meta-item"><span>Ouverture&nbsp; <strong>{formatDate(c.opensAt)}</strong></span></div>
                                            <div className="wp-meta-item"><span>Clôture&nbsp; <strong>{formatDate(c.deadline)}</strong></span></div>
                                        </div>
                                        {c.state === "cloture" && <div className="deadline-passed">Cet appel est clôturé.</div>}
                                    </div>

                                    <div className="wp-card-footer">
                                        <button className="btn btn-secondary btn-small" onClick={() => open(c._id)}>Détails</button>
                                        {isOpen && (
                                            <button className="btn btn-primary btn-small" onClick={() => open(c._id)}>Candidater</button>
                                        )}
                                        {c.conditionsUrl && (
                                            <a
                                                className="btn btn-link btn-small"
                                                href={`${API_BASE_URL}${c.conditionsUrl}`}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                Conditions (PDF)
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {selected && <CallModal call={selected} onClose={close} />}
        </section>
    );
}

function CallModal({ call, onClose }) {
    return (
        <div className="sub-modal-overlay" onClick={onClose}>
            <div className="sub-modal" onClick={(e) => e.stopPropagation()}>
                <div className="sub-modal-header">
                    <h2>{call.title}</h2>
                    <button className="sub-modal-close" onClick={onClose} aria-label="Fermer">×</button>
                </div>
                <div className="sub-modal-body">
                    <div className="sub-modal-meta">
                        <div className="sub-modal-meta-item"><strong>Cohorte</strong><p>{call.cohortYear}</p></div>
                        <div className="sub-modal-meta-item"><strong>Ouverture</strong><p>{formatDate(call.opensAt)}</p></div>
                        <div className="sub-modal-meta-item"><strong>Clôture</strong><p>{formatDate(call.deadline)}</p></div>
                    </div>

                    {SECTIONS.filter(([key]) => call[key]).map(([key, label]) => (
                        <div key={key} className="sub-modal-section aref-modal-section">
                            <h3>{label}</h3>
                            <p>{call[key]}</p>
                        </div>
                    ))}

                    {call.conditionsUrl && (
                        <p>
                            <a className="btn btn-secondary btn-small" href={`${API_BASE_URL}${call.conditionsUrl}`} target="_blank" rel="noreferrer">
                                Télécharger les conditions (PDF)
                            </a>
                        </p>
                    )}
                    <p className="aref-hint">Une question ? {call.contactEmail}</p>

                    {call.state === "ouvert" && <ApplicationForm call={call} />}
                    {call.state === "a_venir" && <p className="aref-hint">Les candidatures ouvriront le {formatDate(call.opensAt)}.</p>}
                    {call.state === "cloture" && <p className="aref-hint">Cet appel est clôturé.</p>}
                </div>
            </div>
        </div>
    );
}

function ApplicationForm({ call }) {
    const token = getAuthToken();
    const navigate = useNavigate();
    const [form, setForm] = useState({ firstName: "", lastName: "", birthDate: "", educationLevel: "", institution: "" });
    const [files, setFiles] = useState({});
    const [consent, setConsent] = useState(false);
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);

    // La photo de profil est obligatoire pour candidater (le serveur le vérifie aussi).
    const [hasPhoto, setHasPhoto] = useState(null);
    useEffect(() => {
        if (!token) return undefined;
        let url = null;
        let cancelled = false;
        fetchAvatarUrl().then((u) => {
            url = u;
            if (!cancelled) setHasPhoto(!!u);
            else if (u) URL.revokeObjectURL(u);
        });
        return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
    }, [token]);

    // Une seule candidature par appel : on prévient avant que le formulaire soit rempli.
    const [alreadyApplied, setAlreadyApplied] = useState(null);
    useEffect(() => {
        if (!token) return;
        fetch(`${API_BASE_URL}/api/fellowship/my-applications`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => r.json())
            .then((d) => setAlreadyApplied((d.data || []).some((a) => a.call?._id === call._id)))
            .catch(() => setAlreadyApplied(false)); // le serveur refuse de toute façon les doublons
    }, [token, call._id]);

    // Ce que le compte connaît déjà n'est pas redemandé ; l'institution reste modifiable.
    const [profile, setProfile] = useState(null);
    useEffect(() => {
        if (!token) return;
        fetch(`${API_BASE_URL}/api/user/profile`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
                const user = d?.user || {};
                setProfile(user);
                setForm((f) => ({ ...f, institution: f.institution || user.university || "" }));
            })
            .catch(() => setProfile({}));
    }, [token]);
    const knownName = profile?.firstName && profile?.name ? `${profile.firstName} ${profile.name}` : null;

    const maxMb = call.limits?.maxFileMb || 10;
    const maxPages = call.limits?.maxPages || 8;

    if (!token) {
        return (
            <div className="aref-form">
                <h3>Candidater</h3>
                <p>Connectez-vous pour déposer votre candidature.</p>
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                    <Link className="btn btn-primary" to="/login">Se connecter</Link>
                    <Link className="btn btn-secondary" to="/register">Créer un compte</Link>
                </div>
            </div>
        );
    }

    if (hasPhoto === null || alreadyApplied === null || profile === null) {
        return <div className="aref-form"><p className="aref-hint">Chargement…</p></div>;
    }
    if (alreadyApplied) {
        return (
            <div className="aref-form">
                <h3>Candidature déjà déposée</h3>
                <p>Vous avez déjà candidaté à cet appel. Suivez ou modifiez votre dossier dans vos soumissions.</p>
                <Link className="btn btn-primary" to="/my-submissions">Voir ma candidature</Link>
            </div>
        );
    }
    if (hasPhoto === false) {
        return (
            <div className="aref-form">
                <h3>Candidater</h3>
                <p>
                    Une photo de profil est obligatoire pour déposer une candidature : elle permet au jury de vous
                    identifier. Ajoutez-la dans vos informations personnelles, puis revenez ici.
                </p>
                <Link className="btn btn-primary" to="/informations personnelles">Ajouter ma photo de profil</Link>
            </div>
        );
    }

    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    const pickFile = (name) => (e) => {
        const file = e.target.files[0];
        setError("");
        if (file && file.size > maxMb * 1024 * 1024) {
            setError(`« ${file.name} » dépasse ${maxMb} Mo. Réduisez-le avec ilovepdf puis réessayez.`);
            e.target.value = "";
            return;
        }
        setFiles((f) => ({ ...f, [name]: file || null }));
    };

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        const missing = FILE_FIELDS.filter((f) => !files[f.name]).map((f) => f.label);
        if (missing.length) return setError("Ajoutez votre dossier de candidature (un seul PDF)");
        if (!consent) return setError("Veuillez accepter le traitement de votre dossier");

        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        FILE_FIELDS.forEach((f) => fd.append(f.name, files[f.name]));
        fd.append("consent", "true");

        setSending(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/fellowship/calls/${call._id}/applications`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: fd,
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(payload.error || "Envoi impossible");
            navigate("/my-submissions", { state: { arefSubmitted: true, emailSent: payload.emailSent } });
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    };

    return (
        <form className="aref-form" onSubmit={submit}>
            <h3>Candidater</h3>
            {error && <div className="aref-error" role="alert">{error}</div>}

            {knownName ? (
                <p>
                    Vous candidatez en tant que <strong>{knownName}</strong>.{" "}
                    <Link to="/informations personnelles">Corriger dans mon profil</Link>
                </p>
            ) : (
                <div className="form-row">
                    <div className="form-group"><label>Prénom <span className="aref-req">*</span></label><input type="text" required value={form.firstName} onChange={set("firstName")} /></div>
                    <div className="form-group"><label>Nom <span className="aref-req">*</span></label><input type="text" required value={form.lastName} onChange={set("lastName")} /></div>
                </div>
            )}
            <div className="form-row">
                <div className="form-group"><label>Date de naissance <span className="aref-req">*</span></label><input type="date" required value={form.birthDate} onChange={set("birthDate")} /></div>
                <div className="form-group"><label>Niveau d&apos;études <span className="aref-req">*</span></label><input type="text" required placeholder="Ex. Master 2, Doctorat" value={form.educationLevel} onChange={set("educationLevel")} /></div>
            </div>
            <div className="form-group"><label>Institution <span className="aref-req">*</span></label><input type="text" required value={form.institution} onChange={set("institution")} /></div>

            <h3>Dossier de candidature (un seul PDF)</h3>
            <p className="aref-hint">
                Regroupez dans <strong>un seul fichier PDF</strong>, dans cet ordre : {DOSSIER_CONTENT.join(", ")}.
                Maximum {maxPages} pages et {maxMb} Mo. Pour fusionner ou réduire vos PDF, vous pouvez utiliser{" "}
                <a href={ILOVEPDF_URL} target="_blank" rel="noreferrer">ilovepdf</a>.
            </p>
            <div className="form-group">
                <label>Dossier complet (PDF) <span className="aref-req">*</span></label>
                <input type="file" accept="application/pdf,.pdf" required onChange={pickFile("dossier")} />
            </div>

            <label className="aref-consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>
                    J&apos;accepte que l&apos;AEGC traite mon dossier de candidature (y compris la lettre de recommandation)
                    pour l&apos;évaluer. Une fois la décision prise, l&apos;AEGC garde une trace (nom, institution, niveau
                    d&apos;études, résultat), même si je retire ma candidature. <span className="aref-req">*</span>
                </span>
            </label>

            <div>
                <button className="btn btn-primary" type="submit" disabled={sending}>
                    {sending ? "Envoi en cours…" : "Envoyer ma candidature"}
                </button>
            </div>
        </form>
    );
}
