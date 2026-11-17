import { Resend } from "resend";
import { config } from "../config/env.js";

const escape = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Confirmation de réception d'une candidature AREF.
// Ne lève jamais : un envoi raté (Resend pas encore configuré, panne) ne doit
// pas faire échouer une candidature déjà enregistrée. Renvoie true si envoyé.
export async function sendApplicationReceived({ to, firstName, callTitle }) {
  if (!config.resendApi || !process.env.RESEND_EMAIL) {
    console.warn("Confirmation AREF non envoyée : Resend n'est pas configuré.");
    return false;
  }
  try {
    const resend = new Resend(config.resendApi);
    const site = config.frontendUrl.replace(/\/$/, "");
    const { error } = await resend.emails.send({
      from: process.env.RESEND_EMAIL,
      to,
      subject: "AEGC – Nous avons bien reçu votre candidature",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #333;">
          <h2 style="color: #2d3e50;">Candidature reçue</h2>
          <p>Bonjour ${escape(firstName)},</p>
          <p>Nous avons bien reçu votre candidature à l'appel
             <strong>${escape(callTitle)}</strong> du programme AEGC Research Fellow (AREF).</p>
          <p>Vous pouvez suivre l'état de votre dossier depuis votre espace :
             <a href="${site}/my-submissions">mes soumissions</a>.</p>
          <p>L'équipe de l'AEGC reviendra vers vous. En cas de question, répondez à ce message ou
             écrivez à info@aegc-web.org.</p>
          <p style="color:#888; font-size: 12px; margin-top: 32px;">AEGC – info@aegc-web.org</p>
        </div>`,
    });
    if (error) {
      console.error("Confirmation AREF refusée par Resend:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Confirmation AREF : erreur d'envoi:", err.message);
    return false;
  }
}
