import { useEffect, useState } from "react";
import { API_BASE_URL } from "../Url";
import Pagination, { usePagination } from "../common/Pagination";
import "../../styles/DataTable.css";

// Abonnés à la newsletter.
export default function SubscribersPanel({ token, flash, openConfirm, onChange }) {
    const [subscribers, setSubscribers] = useState(null);
    const pager = usePagination(subscribers || [], 20);

    useEffect(() => {
        fetch(`${API_BASE_URL}/subscribe`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`code ${r.status}`))))
            .then((data) => setSubscribers(Array.isArray(data) ? data : []))
            .catch(() => setSubscribers([]));
    }, [token]);

    const handleDelete = async (id) => {
        try {
            const res = await fetch(`${API_BASE_URL}/subscribe/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error(`le serveur a répondu ${res.status}`);
            setSubscribers((list) => list.filter((s) => s._id !== id));
            flash("Abonné supprimé");
            onChange?.();
        } catch (err) {
            flash(`Suppression impossible : ${err.message}`);
        }
    };

    if (subscribers === null) return <p className="adm-empty">Chargement…</p>;

    return (
        <div className="subscribers-section">
            <h2>Abonnés à la newsletter ({subscribers.length})</h2>
            {subscribers.length === 0 ? (
                <p className="adm-empty">Aucun abonné pour le moment.</p>
            ) : (
                <>
                    <div ref={pager.topRef} className="dt-wrap">
                        <table className="dt">
                            <thead><tr><th>Abonné</th><th>Inscrit le</th><th aria-label="Actions"></th></tr></thead>
                            <tbody>
                                {pager.pageItems.map((s) => (
                                    <tr key={s._id}>
                                        <td>
                                            <span className="dt-main">{[s.name, s.lastName].filter(Boolean).join(" ") || "—"}</span>
                                            <span className="dt-sub">{s.email}</span>
                                        </td>
                                        <td className="dt-nowrap">{new Date(s.createdAt).toLocaleDateString("fr-FR")}</td>
                                        <td>
                                            <button
                                                className="dt-link dt-link--danger"
                                                aria-label={`Supprimer ${s.email}`}
                                                onClick={() => openConfirm({
                                                    title: "Supprimer l'abonné",
                                                    message: `Désinscrire ${s.email} de la newsletter ?`,
                                                    onConfirm: () => handleDelete(s._id),
                                                })}
                                            >
                                                Supprimer
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <Pagination page={pager.page} pageCount={pager.pageCount} total={pager.total}
                        from={pager.from} to={pager.to} onChange={pager.goTo} unit="abonnés" />
                </>
            )}
        </div>
    );
}
