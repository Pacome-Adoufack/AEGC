import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getAuthToken } from "../../utils/auth";
import { API_BASE_URL } from "../Url";
import "../../styles/NewsletterConsent.css";

/**
 * Demande son consentement à un membre qui n'a jamais répondu.
 *
 * Les comptes créés avant la case à cocher n'ont pas de préférence
 * enregistrée : on ne peut pas leur écrire sans avoir demandé, et on ne peut
 * pas non plus supposer un refus. Ce bandeau pose la question une fois, à la
 * connexion, et n'apparaît plus ensuite — quelle que soit la réponse.
 *
 * Il ne bloque rien : on peut l'ignorer et continuer à naviguer.
 */
// « Me demander plus tard » : on retient la date dans ce navigateur et on ne
// redemande qu'après ce délai. Aucun consentement n'est enregistré côté serveur,
// donc aucun courriel ne part tant que le membre n'a pas dit oui.
const SNOOZE_DAYS = 7;
const AUTH_PAGES = ["/login", "/register"];
const SHOW_DELAY_MS = 2000;
const snoozeKey = () => {
    try {
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        return `nl-consent-snooze:${u._id || u.id || u.email || "anon"}`;
    } catch {
        return "nl-consent-snooze:anon";
    }
};
const isSnoozed = () => {
    try {
        const until = Number(localStorage.getItem(snoozeKey()));
        return until > Date.now();
    } catch {
        return false;
    }
};

export default function NewsletterConsentBanner() {
    const [visible, setVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [done, setDone] = useState("");

    // Jamais pendant la connexion : on attend la page d'arrivée, puis un court délai.
    const { pathname } = useLocation();
    const onAuthPage = AUTH_PAGES.includes(pathname);
    const [settled, setSettled] = useState(false);
    useEffect(() => {
        if (onAuthPage) return undefined;
        const timer = setTimeout(() => setSettled(true), SHOW_DELAY_MS);
        return () => clearTimeout(timer);
    }, [onAuthPage]);

    const token = getAuthToken();

    useEffect(() => {
        if (!token || isSnoozed()) return undefined;
        let cancelled = false;

        (async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/api/newsletter/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!res.ok) return;
                const payload = await res.json();
                // `answered` vient du serveur : il distingue « a refusé » de
                // « n'a jamais été sollicité ».
                // `eligible` : le serveur réserve le bandeau aux comptes normaux.
                if (!cancelled && payload.answered === false && payload.eligible !== false) setVisible(true);
            } catch {
                // Silencieux : un bandeau d'abonnement ne doit jamais gêner la
                // navigation si le serveur ne répond pas.
            }
        })();

        return () => { cancelled = true; };
    }, [token]);

    const answer = useCallback(async (optIn) => {
        setSaving(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/newsletter/me`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ optIn }),
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(payload.error || "Enregistrement impossible");
            setDone(payload.message || "Préférence enregistrée");
            setTimeout(() => setVisible(false), 2500);
        } catch {
            setDone("Impossible d'enregistrer votre choix. Réessayez plus tard.");
        } finally {
            setSaving(false);
        }
    }, [token]);

    const later = () => {
        try {
            localStorage.setItem(snoozeKey(), String(Date.now() + SNOOZE_DAYS * 24 * 3600 * 1000));
        } catch {
            // Stockage indisponible : le bandeau reviendra au prochain chargement.
        }
        setVisible(false);
    };

    if (!visible || !settled || onAuthPage) return null;

    return (
        <div className="nl-consent" role="region" aria-label="Actualités de l'AEGC">
            {done ? (
                <p className="nl-consent-done">{done}</p>
            ) : (
                <>
                    <p className="nl-consent-text">
                        Souhaitez-vous recevoir les actualités de l&apos;AEGC par courriel ?
                        Vous pourrez vous désinscrire à tout moment.
                    </p>
                    <div className="nl-consent-actions">
                        <button className="nl-consent-later" onClick={later} disabled={saving}>
                            Me demander plus tard
                        </button>
                        <button className="nl-consent-no" onClick={() => answer(false)} disabled={saving}>
                            Non merci
                        </button>
                        <button className="nl-consent-yes" onClick={() => answer(true)} disabled={saving}>
                            {saving ? "…" : "Oui, je m'abonne"}
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
