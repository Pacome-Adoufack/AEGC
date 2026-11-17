import { useEffect, useState } from "react";
import { API_BASE_URL } from "../Url";
import Pagination, { usePagination } from "../common/Pagination";
import "../../styles/DataTable.css";

// Messages reçus via le formulaire de contact du site.
export default function ContactsPanel({ token, flash, openConfirm, onChange }) {
    const [contacts, setContacts] = useState(null);
    const pager = usePagination(contacts || [], 15);

    useEffect(() => {
        fetch(`${API_BASE_URL}/contact`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`code ${r.status}`))))
            .then((data) => setContacts(Array.isArray(data) ? data : []))
            .catch(() => setContacts([]));
    }, [token]);

    const handleDelete = async (id) => {
        try {
            const res = await fetch(`${API_BASE_URL}/contact/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error(`le serveur a répondu ${res.status}`);
            setContacts((list) => list.filter((c) => c._id !== id));
            flash("Message supprimé");
            onChange?.();
        } catch (err) {
            flash(`Suppression impossible : ${err.message}`);
        }
    };

    if (contacts === null) return <p className="adm-empty">Chargement…</p>;

    return (
        <div className="contacts-section">
            <h2>Messages reçus ({contacts.length})</h2>
            {contacts.length === 0 ? (
                <p className="adm-empty">Aucun message pour le moment.</p>
            ) : (
                <>
                    <div ref={pager.topRef} className="dt-wrap">
                        <table className="dt">
                            <thead><tr><th>Expéditeur</th><th>Message</th><th>Reçu le</th><th aria-label="Actions"></th></tr></thead>
                            <tbody>
                                {pager.pageItems.map((c) => (
                                    <tr key={c._id}>
                                        <td>
                                            <span className="dt-main">{c.email}</span>
                                        </td>
                                        <td style={{ minWidth: "18rem", whiteSpace: "pre-wrap" }}>
                                            <span className="dt-main">{c.subject}</span>
                                            <span className="dt-sub" style={{ whiteSpace: "pre-wrap" }}>{c.message}</span>
                                        </td>
                                        <td className="dt-nowrap">{new Date(c.createdAt).toLocaleString("fr-FR")}</td>
                                        <td>
                                            <div className="dt-actions">
                                                <a className="dt-link" href={`mailto:${c.email}?subject=${encodeURIComponent(`Re: ${c.subject}`)}`}>
                                                    Répondre
                                                </a>
                                                <button
                                                    className="dt-link dt-link--danger"
                                                    onClick={() => openConfirm({
                                                        title: "Supprimer le message",
                                                        message: `Supprimer le message de ${c.email} ?`,
                                                        onConfirm: () => handleDelete(c._id),
                                                    })}
                                                >
                                                    Supprimer
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <Pagination page={pager.page} pageCount={pager.pageCount} total={pager.total}
                        from={pager.from} to={pager.to} onChange={pager.goTo} unit="messages" />
                </>
            )}
        </div>
    );
}
