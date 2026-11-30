import { escapeHtml, sendMail } from "./mailer.js";

const STATUS_LABELS = {
  soumis: "Soumis",
  en_evaluation: "En évaluation",
  complement_demande: "Complément demandé",
  retenu: "Retenu",
  non_retenu: "Non retenu",
};

// Confirmation de réception d'une candidature AREF. Renvoie true si envoyé.
export const sendApplicationReceived = ({ to, firstName, callTitle }) =>
  sendMail({
    to,
    subject: "AEGC – Nous avons bien reçu votre candidature",
    heading: "Candidature reçue",
    firstName,
    paragraphs: [
      `Nous avons bien reçu votre candidature à l'appel <strong>${escapeHtml(callTitle)}</strong> du programme AEGC Research Fellow (AREF).`,
    ],
  });

// Changement de statut décidé par l'équipe. Le message éventuel se lit dans l'espace personnel.
export const sendApplicationStatus = ({ to, firstName, callTitle, status, hasMessage }) =>
  sendMail({
    to,
    subject: "AEGC – Le suivi de votre candidature a changé",
    heading: "Suivi de votre candidature",
    firstName,
    paragraphs: [
      `Votre candidature à l'appel <strong>${escapeHtml(callTitle)}</strong> est au statut : <strong>${STATUS_LABELS[status] || escapeHtml(status)}</strong>.`,
      ...(hasMessage ? ["L'équipe vous a laissé un message, à lire dans votre espace."] : []),
    ],
  });
