import { API_BASE_URL } from "../components/Url";

export const STATUS_LABELS = {
    soumis: "Soumis",
    en_evaluation: "En évaluation",
    complement_demande: "Complément demandé",
    retenu: "Retenu",
    non_retenu: "Non retenu",
};

export const STATUS_OPTIONS = Object.keys(STATUS_LABELS);

// Un seul PDF regroupe les quatre pièces, dans cet ordre.
export const FILE_FIELDS = [
    { name: "dossier", label: "Dossier de candidature" },
];
export const DOSSIER_CONTENT = ["CV", "lettre de motivation", "lettre de recommandation", "note de projet de recherche"];

export const CALL_STATE_LABELS = {
    ouvert: "Ouvert",
    a_venir: "À venir",
    cloture: "Clôturé",
    brouillon: "Brouillon",
};

export const ILOVEPDF_URL = "https://www.ilovepdf.com/compress_pdf";

export const formatDate = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "-" : d.toLocaleDateString("fr-FR", { timeZone: "UTC" });
};

export const formatSize = (bytes) => {
    if (!bytes && bytes !== 0) return "";
    if (bytes < 1024) return `${bytes} o`;
    return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} Ko` : `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
};

// Les pièces d'un dossier sont protégées : on les récupère avec l'en-tête
// Authorization, puis on les ouvre depuis une URL locale. Jamais de jeton dans l'URL.
export async function openProtectedFile(path, token) {
    const res = await fetch(`${API_BASE_URL}${path}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error("Fichier introuvable ou accès refusé");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
}
