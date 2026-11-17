import { useEffect, useState } from "react";
import { API_BASE_URL } from "../Url";
import Pagination, { usePagination } from "../common/Pagination";
import "../../styles/DataTable.css";

const fmt = (d) => new Date(d).toLocaleDateString("fr-FR");

// Tableau d'inscriptions : participant (nom + email), intitulé, date.
function ReservationTable({ pager, label, rows, unit }) {
    return (
        <>
            <div ref={pager.topRef} className="dt-wrap">
                <table className="dt">
                    <thead><tr><th>Participant</th><th>{label}</th><th>Date</th></tr></thead>
                    <tbody>
                        {pager.pageItems.map((r) => (
                            <tr key={r._id}>
                                <td>
                                    <span className="dt-main">{rows.person(r)}</span>
                                    <span className="dt-sub">{rows.email(r)}</span>
                                </td>
                                <td>{rows.title(r)}</td>
                                <td className="dt-nowrap">{fmt(r.createdAt)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pagination page={pager.page} pageCount={pager.pageCount} total={pager.total}
                from={pager.from} to={pager.to} onChange={pager.goTo} unit={unit} />
        </>
    );
}

const ACTIVITY_ROWS = {
    person: (r) => `${r.user?.firstName || ""} ${r.user?.name || ""}`.trim(),
    email: (r) => r.user?.email,
    title: (r) => r.activity?.name,
};
const FORMATION_ROWS = {
    person: (r) => `${r.firstName || ""} ${r.lastName || ""}`.trim(),
    email: (r) => r.email,
    title: (r) => r.formationId?.title,
};

// Inscriptions aux activités et aux formations.
export default function ReservationsPanel({ token }) {
    const [reservations, setReservations] = useState(null);
    const [failed, setFailed] = useState(false);

    const activities = reservations?.activities || [];
    const formations = reservations?.formations || [];
    const activityPager = usePagination(activities, 15);
    const formationPager = usePagination(formations, 15);

    useEffect(() => {
        fetch(`${API_BASE_URL}/reservation/all`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`code ${r.status}`))))
            .then(setReservations)
            .catch(() => setFailed(true));
    }, [token]);

    if (failed) return <p className="adm-empty">Impossible de charger les réservations.</p>;
    if (!reservations) return <p className="adm-empty">Chargement…</p>;

    return (
        <div className="reservations-section">
            <h2>Réservations</h2>

            <h3>Activités ({activities.length})</h3>
            {activities.length === 0 ? (
                <p className="adm-empty">Aucune réservation d'activité.</p>
            ) : (
                <ReservationTable pager={activityPager} label="Activité" rows={ACTIVITY_ROWS} unit="réservations" />
            )}

            <h3 style={{ marginTop: "2rem" }}>Formations ({formations.length})</h3>
            {formations.length === 0 ? (
                <p className="adm-empty">Aucune inscription à une formation.</p>
            ) : (
                <ReservationTable pager={formationPager} label="Formation" rows={FORMATION_ROWS} unit="inscriptions" />
            )}
        </div>
    );
}
