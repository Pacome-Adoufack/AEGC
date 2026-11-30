import User from "../models/User.js";
import { escapeHtml, sendMail } from "./mailer.js";

const STATUS_LABELS = {
  soumise: "Soumise",
  en_revision: "En révision",
  revision_requise: "Révision requise",
  rejetee: "Rejetée",
  acceptee: "Acceptée",
};

// Étapes du suivi d'un working paper. Le contenu des commentaires n'est pas recopié
// dans le courriel : il se lit dans l'espace personnel.
const EVENTS = {
  received: {
    subject: "Nous avons bien reçu votre soumission",
    lines: (title) => [`Votre travail <strong>${title}</strong> a bien été enregistré.`],
  },
  newVersion: {
    subject: "Nouvelle version reçue",
    lines: (title) => [`La nouvelle version de <strong>${title}</strong> a bien été enregistrée.`],
  },
  status: {
    subject: "Le statut de votre soumission a changé",
    lines: (title, { status }) => [
      `Votre travail <strong>${title}</strong> est maintenant au statut : <strong>${STATUS_LABELS[status] || escapeHtml(status)}</strong>.`,
    ],
  },
  comment: {
    subject: "Nouveau commentaire sur votre soumission",
    lines: (title) => [`Un commentaire a été ajouté sur <strong>${title}</strong>.`],
  },
  revision: {
    subject: "Des modifications sont demandées",
    lines: (title) => [
      `Des modifications sont demandées sur <strong>${title}</strong>.`,
      "Le détail est disponible dans votre espace, d'où vous pouvez déposer une nouvelle version.",
    ],
  },
};

// Prévient l'auteur de la soumission. Ne lève jamais ; à appeler sans attendre.
export async function notifySubmissionAuthor(submission, event, details = {}) {
  try {
    const authorId = submission.submittedBy?._id || submission.submittedBy;
    const author = await User.findById(authorId).select("email firstName").lean();
    if (!author?.email) return false;
    const { subject, lines } = EVENTS[event];
    return await sendMail({
      to: author.email,
      subject: `AEGC – ${subject}`,
      heading: subject,
      firstName: author.firstName,
      paragraphs: lines(escapeHtml(submission.articleTitle), details),
    });
  } catch (err) {
    console.error("Notification de soumission impossible:", err.message);
    return false;
  }
}
