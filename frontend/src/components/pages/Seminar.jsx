import { useEffect, useState } from "react";
import "../../styles/Seminar.css";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../Url";
import ConfirmDialog from "../common/ConfirmDialog";
import { activityStart, formatActivityDate } from "../../utils/activityDate";
import { useTranslation } from "react-i18next";

const WEEK = 7 * 24 * 60 * 60 * 1000;

const people = (list) => list.map((p) => (p.subtitle ? `${p.name} (${p.subtitle})` : p.name)).join(", ");

// onAvailabilityChange(bool) : prévient la page hôte s'il y a des séminaires à
// afficher, pour qu'elle masque la colonne au lieu d'y montrer un bloc vide.
const Seminar = ({ onAvailabilityChange }) => {
  const { t, i18n } = useTranslation();
  const [activities, setActivities] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [reservations, setReservations] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [now] = useState(() => new Date());
  const [confirmState, setConfirmState] = useState({ isOpen: false, title: '', message: '', onConfirm: null, type: 'danger' });

  const openConfirm = ({ title, message, onConfirm, type = 'danger' }) => {
    setConfirmState({ isOpen: true, title, message, onConfirm, type });
  };

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/activities`);
        const data = await response.json();
        setActivities(Array.isArray(data) ? data : []);
      } catch {
        setLoadError(t("seminars.loadError"));
      } finally {
        setLoaded(true);
      }
    };
    fetchActivities();
  }, [t]);

  useEffect(() => {
    const fetchReservations = async () => {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) return;
      try {
        const response = await fetch(`${API_BASE_URL}/reservation`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        setReservations(Array.isArray(data) ? data : []);
      } catch {
        // ne pas afficher d'erreur bloquante pour les réservations
      }
    };
    fetchReservations();
  }, []);

  const handleDeleteReservation = async (Id) => {
    try {
      await fetch(`${API_BASE_URL}/reservation/${Id}`, { method: "DELETE" });
      setReservations((prev) => prev.filter((r) => r._id.toString() !== Id.toString()));
    } catch {
      // silencieux
    }
  };

  const askDeleteReservation = (Id) => {
    openConfirm({
      title: t("seminars.cancelTitle"),
      message: t("seminars.cancelConfirm"),
      onConfirm: () => handleDeleteReservation(Id),
    });
  };

  // Les webinaires restent visibles une semaine après leur tenue, le plus proche en tête.
  const visibleActivities = activities
    .filter((a) => now - activityStart(a) <= WEEK)
    .sort((a, b) => activityStart(a) - activityStart(b));

  const hasActivities = visibleActivities.length > 0;
  useEffect(() => {
    if (loaded) onAvailabilityChange?.(hasActivities);
  }, [loaded, hasActivities, onAvailabilityChange]);

  const locale = i18n.language?.startsWith("en") ? "en-GB" : "fr-FR";

  return (
    <div className="meeting-container">
      <div className="meeting-content">
        <h1>{t("seminars.title")}</h1>

        {loadError && <p className="seminar-error">{loadError}</p>}
        {loaded && !loadError && !hasActivities && <p className="seminar-empty">{t("seminars.noUpcoming")}</p>}

        <div className="activity-list">
          {visibleActivities.map((activity) => {
            const isPast = activityStart(activity) < now;
            const reservation = reservations.find((r) => {
              const rId = typeof r.activity === "object" ? r.activity?._id : r.activity;
              return String(rId) === String(activity._id);
            });

            return (
              <article key={activity._id} className="activity-card">
                <div className="activity-meta">
                  <span>{formatActivityDate(activity.date, locale)}</span>
                  <span>{t("seminars.paris")} {activity.timeParis}</span>
                  <span>{t("seminars.yaounde")} {activity.timeYaounde}</span>
                </div>
                <h2>{activity.name}</h2>
                {activity.description && <p className="activity-description">{activity.description}</p>}
                <div className="activity-info">
                  {activity.moderators?.length > 0 && (
                    <div><strong>{t("seminars.moderator")}</strong> {people(activity.moderators)}</div>
                  )}
                  {activity.participants?.length > 0 && (
                    <div><strong>{t("seminars.speaker")}</strong> {people(activity.participants)}</div>
                  )}
                  {activity.location && <div>{activity.location}</div>}
                </div>

                <div className="card-actions">
                  {isPast ? (
                    <Link to="/questionnaire" className="reserve-button">{t("seminars.questionnaire")}</Link>
                  ) : reservation ? (
                    <button onClick={() => askDeleteReservation(reservation._id)} className="delete-button">
                      {t("seminars.cancel")}
                    </button>
                  ) : (
                    <Link to={`/reservation/${activity._id}`} className="reserve-button">{t("seminars.reserve")}</Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <ConfirmDialog
          isOpen={confirmState.isOpen}
          title={confirmState.title}
          message={confirmState.message}
          type={confirmState.type}
          onConfirm={() => {
            if (typeof confirmState.onConfirm === "function") confirmState.onConfirm();
          }}
          onClose={() => setConfirmState((s) => ({ ...s, isOpen: false }))}
        />
      </div>
    </div>
  );
};

export default Seminar;
