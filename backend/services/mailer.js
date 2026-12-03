import { config } from "../config/env.js";
import { sendEmail, smtpConfigured } from "./smtp.js";

export const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const siteUrl = (path) => `${config.frontendUrl.replace(/\/$/, "")}${path}`;

// Courriel de suivi à un membre. `paragraphs` est du HTML : échapper toute valeur saisie.
// Ne lève jamais : un envoi raté (SMTP pas encore configuré, panne) ne doit pas
// faire échouer une action déjà enregistrée. Renvoie true si envoyé.
export async function sendMail({ to, subject, heading, firstName, paragraphs, link = { path: "/my-submissions", label: "mes soumissions" } }) {
  if (!smtpConfigured) {
    console.warn(`Courriel « ${subject} » non envoyé : le SMTP n'est pas configuré.`);
    return false;
  }
  try {
    await sendEmail({
      to,
      subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #333;">
          <h2 style="color: #2d3e50;">${escapeHtml(heading)}</h2>
          <p>Bonjour ${escapeHtml(firstName)},</p>
          ${paragraphs.map((p) => `<p>${p}</p>`).join("\n          ")}
          <p>Suivez votre dossier depuis votre espace :
             <a href="${siteUrl(link.path)}">${escapeHtml(link.label)}</a>.</p>
          <p>En cas de question, écrivez à info@aegc-web.org.</p>
          <p style="color:#888; font-size: 12px; margin-top: 32px;">AEGC – info@aegc-web.org</p>
        </div>`,
    });
    return true;
  } catch (err) {
    console.error(`Courriel « ${subject} » : erreur d'envoi:`, err.message);
    return false;
  }
}

// Prévient l'équipe (ADMIN_EMAIL, sinon la boîte d'envoi) d'un nouvel événement.
// `lines` : valeurs saisies par des visiteurs, donc échappées ici. Ne lève jamais.
export async function notifyTeam({ subject, lines, replyTo }) {
  if (!smtpConfigured || !config.adminEmail) return false;
  try {
    await sendEmail({
      to: config.adminEmail,
      subject: `[AEGC] ${subject}`,
      replyTo,
      html: `<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 24px; color: #333;">
          ${lines.map((l) => `<p>${escapeHtml(l).replaceAll("\n", "<br>")}</p>`).join("")}
          <p style="color:#888; font-size: 12px;">Message automatique du site AEGC.</p>
        </div>`,
    });
    return true;
  } catch (err) {
    console.error(`Alerte équipe « ${subject} » : erreur d'envoi:`, err.message);
    return false;
  }
}
