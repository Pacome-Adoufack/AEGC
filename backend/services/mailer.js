import { Resend } from "resend";
import { config } from "../config/env.js";

export const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const siteUrl = (path) => `${config.frontendUrl.replace(/\/$/, "")}${path}`;

// Courriel de suivi à un membre. `paragraphs` est du HTML : échapper toute valeur saisie.
// Ne lève jamais : un envoi raté (Resend pas encore configuré, panne) ne doit pas
// faire échouer une action déjà enregistrée. Renvoie true si envoyé.
export async function sendMail({ to, subject, heading, firstName, paragraphs }) {
  if (!config.resendApi || !process.env.RESEND_EMAIL) {
    console.warn(`Courriel « ${subject} » non envoyé : Resend n'est pas configuré.`);
    return false;
  }
  try {
    const resend = new Resend(config.resendApi);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_EMAIL,
      to,
      subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #333;">
          <h2 style="color: #2d3e50;">${escapeHtml(heading)}</h2>
          <p>Bonjour ${escapeHtml(firstName)},</p>
          ${paragraphs.map((p) => `<p>${p}</p>`).join("\n          ")}
          <p>Suivez votre dossier depuis votre espace :
             <a href="${siteUrl("/my-submissions")}">mes soumissions</a>.</p>
          <p>En cas de question, écrivez à info@aegc-web.org.</p>
          <p style="color:#888; font-size: 12px; margin-top: 32px;">AEGC – info@aegc-web.org</p>
        </div>`,
    });
    if (error) {
      console.error(`Courriel « ${subject} » refusé par Resend:`, error);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`Courriel « ${subject} » : erreur d'envoi:`, err.message);
    return false;
  }
}
