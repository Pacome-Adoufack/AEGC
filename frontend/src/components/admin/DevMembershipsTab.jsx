import { useState, useEffect } from "react";
import { API_BASE_URL } from "../Url";
import ConfirmDialog from "../common/ConfirmDialog";
import Pagination, { usePagination } from "../common/Pagination";
import { useBusy } from "../../utils/useBusy";
import "../../styles/DataTable.css";

const formatDateSafe = (d) => {
    if (!d) return "-";
    const t = new Date(d);
    return isNaN(t.getTime()) ? "-" : t.toLocaleDateString("fr-FR");
};

export default function DevMembershipsTab({ token, setMessage }) {
    const [busy, run] = useBusy();
    const [memberships, setMemberships] = useState([]);
    const [membershipStats, setMembershipStats] = useState(null);
    const [showActivateModal, setShowActivateModal] = useState(false);
    const [selectedEmail, setSelectedEmail] = useState("");
    const [activateFeedback, setActivateFeedback] = useState("");
    const [confirmState, setConfirmState] = useState({ isOpen: false, title: "", message: "", onConfirm: null });

    const loadAll = () => {
        fetch(`${API_BASE_URL}/memberships`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => r.json())
            .then((data) => { if (data.success) setMemberships(data.data); })
            .catch(console.error);

        fetch(`${API_BASE_URL}/memberships/stats`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => r.json())
            .then((data) => { if (data.success) setMembershipStats(data.stats); })
            .catch(console.error);
    };

    useEffect(() => { loadAll(); }, []);

    const handleActivate = async () => {
        setActivateFeedback("");
        try {
            const response = await fetch(`${API_BASE_URL}/memberships/activate`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ email: selectedEmail }),
            });
            const data = await response.json();
            if (data.success) {
                setMessage("Cotisation activée avec succès");
                setShowActivateModal(false);
                setSelectedEmail("");
                loadAll();
            } else {
                const feedback =
                    response.status === 404 ? "Utilisateur non trouvé avec cet email."
                    : response.status === 409 ? "Abonnement déjà actif pour cet utilisateur."
                    : data.error || data.message || "Erreur lors de l'activation.";
                setActivateFeedback(feedback);
                setMessage("Erreur: " + feedback);
            }
        } catch (err) {
            const feedback = "Erreur serveur ou réseau: " + err.message;
            setActivateFeedback(feedback);
            setMessage(feedback);
        }
        setTimeout(() => setMessage(""), 3000);
    };

    // Pause réversible : « revoked » retire l'accès au membre sans effacer la
    // cotisation, « approved » le lui rend (tant que la date de fin n'est pas passée).
    const handleSetStatus = async (m, submissionStatus) => {
        const pausing = submissionStatus === "revoked";
        try {
            const response = await fetch(`${API_BASE_URL}/memberships/${m._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ submissionStatus }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || data.message || `code ${response.status}`);
            setMessage(pausing ? "Cotisation suspendue" : "Cotisation réactivée");
            loadAll();
        } catch (err) {
            setMessage("Action impossible : " + err.message);
        }
        setTimeout(() => setMessage(""), 3000);
    };

    const askPause = (m) =>
        setConfirmState({
            isOpen: true,
            title: "Suspendre la cotisation",
            message: `Suspendre la cotisation ${m.paymentNumber} de ${m.user?.email || "ce membre"} ? Il perdra son statut de membre jusqu'à la réactivation.`,
            onConfirm: () => handleSetStatus(m, "revoked"),
        });

    const listedMemberships = memberships.filter((m) => {
        const status = m.submissionStatus || m.paymentStatus;
        return status === "approved" || status === "revoked";
    });

    const pager = usePagination(listedMemberships, 15);

    return (
        <div className="memberships-section">
            <h2>Gestion des Cotisations</h2>

            {membershipStats && (
                <div className="membership-stats-grid">
                    <div className="stat-card membership-active"><h3>Actives</h3><div className="stat-number">{membershipStats.active}</div></div>
                    <div className="stat-card membership-expired"><h3>Expirées</h3><div className="stat-number">{membershipStats.expired}</div></div>
                    <div className="stat-card membership-pending"><h3>En attente</h3><div className="stat-number">{membershipStats.pending}</div></div>
                    <div className="stat-card membership-total"><h3>Total</h3><div className="stat-number">{membershipStats.total}</div></div>
                </div>
            )}

            <div className="membership-actions">
                <button className="btn-activate" onClick={() => setShowActivateModal(true)}>
                    Activer une cotisation manuellement
                </button>
            </div>

            <h3>Liste des cotisations ({listedMemberships.length})</h3>
            <div ref={pager.topRef} className="dt-wrap">
                <table className="dt">
                    <thead>
                        <tr>
                            <th>Membre</th><th>Statut</th><th>Montant</th><th>N° Paiement</th>
                            <th>Début</th><th>Fin</th><th>Méthode</th><th aria-label="Actions"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {pager.pageItems.map((m) => {
                            const status = m.submissionStatus || m.paymentStatus;
                            const expired = m.endDate && new Date(m.endDate) <= new Date();
                            const [statusLabel, statusCls] =
                                status === "approved" && expired ? ["Expirée", "is-warn"]
                                : status === "approved" ? ["Approuvée", "is-on"]
                                : status === "pending" ? ["En attente", ""]
                                : status === "revoked" ? ["Suspendue", "is-off"]
                                : status === "rejected" || status === "cancelled" ? ["Rejetée", "is-off"]
                                : [status || "-", ""];

                            const methodLabel =
                                m.submissionMethod === "bank_transfer" ? "Virement"
                                : m.submissionMethod === "orange_money" ? "Orange Money"
                                : m.submissionMethod === "mtn_momo" ? "MTN MoMo"
                                : m.submissionMethod === "manual_form" ? "Formulaire"
                                : m.submissionMethod === "email" ? "Courriel"
                                : m.submissionMethod === "online" ? "En ligne"
                                : !m.submissionMethod && m.paymentMethod === "manual" ? "Manuel"
                                : "-";

                            return (
                                <tr key={m._id}>
                                    <td>
                                        <span className="dt-main">{m.user?.firstName} {m.user?.name}</span>
                                        <span className="dt-sub">{m.user?.email}</span>
                                    </td>
                                    <td><span className={`dt-status ${statusCls}`}>{statusLabel}</span></td>
                                    <td className="dt-nowrap">{m.amount} {m.currency}</td>
                                    <td>{m.paymentNumber}</td>
                                    <td className="dt-nowrap">{formatDateSafe(m.startDate)}</td>
                                    <td className="dt-nowrap">{formatDateSafe(m.endDate)}</td>
                                    <td>{methodLabel}</td>
                                    <td>
                                        {status === "revoked" ? (
                                            <button className="dt-link" onClick={() => handleSetStatus(m, "approved")}>Réactiver</button>
                                        ) : (
                                            <button className="dt-link dt-link--danger" onClick={() => askPause(m)}>Suspendre</button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <Pagination page={pager.page} pageCount={pager.pageCount} total={pager.total}
                from={pager.from} to={pager.to} onChange={pager.goTo} unit="cotisations" />

            {showActivateModal && (
                <div className="modal-overlay" onClick={() => setShowActivateModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Activer une cotisation manuellement</h3>
                        <div className="modal-form">
                            <label>Email de l'utilisateur</label>
                            <input
                                type="email"
                                value={selectedEmail}
                                onChange={(e) => setSelectedEmail(e.target.value)}
                                placeholder="exemple@email.com"
                            />
                            {activateFeedback && (
                                <div className="inline-feedback" style={{ marginTop: "0.75rem" }}>
                                    {activateFeedback}
                                </div>
                            )}
                            <div className="modal-actions">
                                <button className="btn-confirm" disabled={busy} onClick={() => run(handleActivate)}>Activer</button>
                                <button className="btn-cancel" onClick={() => { setShowActivateModal(false); setSelectedEmail(""); setActivateFeedback(""); }}>
                                    Annuler
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog
                isOpen={confirmState.isOpen}
                title={confirmState.title}
                message={confirmState.message}
                type="danger"
                onConfirm={() => { if (typeof confirmState.onConfirm === "function") confirmState.onConfirm(); }}
                onClose={() => setConfirmState((s) => ({ ...s, isOpen: false }))}
            />
        </div>
    );
}
