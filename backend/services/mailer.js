import { config } from "../config/env.js";
import { sendEmail, smtpConfigured } from "./smtp.js";

export const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const siteUrl = (path) => `${config.frontendUrl.replace(/\/$/, "")}${path}`;

// Gabarit commun à tous les courriels du site : logo, titre, texte, bouton
// facultatif (avec son lien en clair dessous, pour les clients qui bloquent les
// styles), pied de page. `paragraphs` est du HTML : échapper toute valeur saisie.
export function renderEmail({ heading, firstName, paragraphs, button, footerNote, internal = false }) {
  const p = (html) => `<p style="margin: 0 0 16px; font-size: 16px; line-height: 1.6; color: #3b4856;">${html}</p>`;
  return `
  <div style="background: #f5f7fa; padding: 24px 12px; font-family: Arial, Helvetica, sans-serif;">
    <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e1e7ee; border-radius: 12px; padding: 32px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <img src="${siteUrl("/logo.png")}" alt="AEGC" height="56" style="height: 56px; width: auto;" />
      </div>
      <h1 style="margin: 0 0 20px; font-size: 22px; line-height: 1.3; text-align: center; color: #14212e;">${escapeHtml(heading)}</h1>
      ${firstName ? p(`Bonjour ${escapeHtml(firstName)},`) : ""}
      ${paragraphs.map(p).join("\n      ")}
      ${
        button
          ? `<p style="text-align: center; margin: 28px 0;">
        <a href="${button.url}" style="background: #1a5fa6; color: #ffffff; padding: 13px 28px; border-radius: 8px; text-decoration: none; font-size: 16px; font-weight: bold; display: inline-block;">${escapeHtml(button.label)}</a>
      </p>
      <p style="margin: 0 0 16px; font-size: 13px; line-height: 1.5; color: #6a7684; word-break: break-all;">
        Le bouton ne s'affiche pas ? Copiez ce lien dans votre navigateur :<br>${escapeHtml(button.url)}
      </p>`
          : ""
      }
      ${footerNote ? `<p style="margin: 0 0 16px; font-size: 13px; line-height: 1.5; color: #6a7684;">${footerNote}</p>` : ""}
      <hr style="border: none; border-top: 1px solid #e1e7ee; margin: 24px 0 16px;" />
      <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #6a7684; text-align: center;">
        Association des Économistes et Gestionnaires du Cameroun (AEGC)<br>
        ${internal ? "Message automatique du site" : "Une question ? Écrivez à info@aegc-web.org"}
      </p>
    </div>
  </div>`;
}

// Courriel de suivi à un membre. `button` : { path, label }, par défaut l'espace « mes soumissions ».
// Ne lève jamais : un envoi raté (SMTP pas encore configuré, panne) ne doit pas
// faire échouer une action déjà enregistrée. Renvoie true si envoyé.
export async function sendMail({ to, subject, heading, firstName, paragraphs, button = { path: "/my-submissions", label: "Suivre mon dossier" } }) {
  if (!smtpConfigured) {
    console.warn(`Courriel « ${subject} » non envoyé : le SMTP n'est pas configuré.`);
    return false;
  }
  try {
    await sendEmail({
      to,
      subject,
      html: renderEmail({ heading, firstName, paragraphs, button: { label: button.label, url: siteUrl(button.path) } }),
    });
    return true;
  } catch (err) {
    console.error(`Courriel « ${subject} » : erreur d'envoi:`, err.message);
    return false;
  }
}

// Prévient l'équipe (ADMIN_EMAIL, sinon la boîte d'envoi) d'un nouvel événement.
// `lines` : textes ou paires [libellé, valeur] saisis par des visiteurs, donc échappés ici.
// Ne lève jamais.
export async function notifyTeam({ subject, lines, replyTo }) {
  if (!smtpConfigured || !config.adminEmail) return false;
  const paragraphs = lines.map((l) =>
    Array.isArray(l)
      ? `<strong style="color: #14212e;">${escapeHtml(l[0])} :</strong><br>${escapeHtml(l[1]).replaceAll("\n", "<br>")}`
      : escapeHtml(l).replaceAll("\n", "<br>"),
  );
  try {
    await sendEmail({
      to: config.adminEmail,
      subject: `[AEGC] ${subject}`,
      replyTo,
      html: renderEmail({ heading: subject, paragraphs, internal: true }),
    });
    return true;
  } catch (err) {
    console.error(`Alerte équipe « ${subject} » : erreur d'envoi:`, err.message);
    return false;
  }
}
