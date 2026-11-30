import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { API_BASE_URL } from "../components/Url";
import { BOARD_MEMBERS } from "../data/boardMembers";

export const BOARD_SECTIONS = ["president", "direction", "poleFinance", "poleCommunication", "poleCouncil"];

const sectionOf = (m) =>
    m.pole || (m.slug === "president" ? "president" : "direction");

const fromApi = (m) => ({
    ...m,
    photo: m.photoUrl ? `${API_BASE_URL}${m.photoUrl}` : null,
    cv: m.cvUrl ? `${API_BASE_URL}${m.cvUrl}` : null,
});

// Liste d'origine (data/boardMembers.js) au même format que l'API. Elle sert tant que
// la base ne contient aucun membre.
const staticBoard = (i18n) => {
    const fr = i18n.getFixedT("fr");
    const en = i18n.getFixedT("en");
    return BOARD_MEMBERS.map((m) => ({
        slug: m.slug,
        section: sectionOf(m),
        name: m.name,
        roleFr: fr(`organization.${m.role}`),
        roleEn: en(`organization.${m.role}`),
        titleFr: m.title.fr,
        titleEn: m.title.en,
        bio: m.bio,
        photo: m.photo,
        cv: m.cv,
    }));
};

export const fetchBoard = async () => {
    const res = await fetch(`${API_BASE_URL}/api/board-members`, { cache: "no-store" });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(payload.error || "Chargement impossible");
    return payload.data.map(fromApi);
};

// Organigramme affiché au public : null tant qu'il charge.
export function useBoard() {
    const { i18n } = useTranslation();
    const [fetched, setFetched] = useState(null);

    useEffect(() => {
        let cancelled = false;
        fetchBoard()
            .catch(() => [])
            .then((data) => { if (!cancelled) setFetched(data); });
        return () => { cancelled = true; };
    }, []);

    const lang = i18n.resolvedLanguage?.startsWith("en") ? "en" : "fr";
    const localize = (m) => ({
        ...m,
        role: (lang === "en" && m.roleEn) || m.roleFr,
        title: (lang === "en" && m.titleEn) || m.titleFr,
    });

    if (fetched === null) return { members: null, lang };
    return { members: (fetched.length ? fetched : staticBoard(i18n)).map(localize), lang };
}
