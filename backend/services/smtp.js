import nodemailer from "nodemailer";
import { config } from "../config/env.js";

export const smtpConfigured = Boolean(config.smtpUser && config.smtpPass);

// Connexion réutilisée vers le SMTP de l'hébergeur (port 465, SSL/TLS).
const transport = smtpConfigured
  ? nodemailer.createTransport({
      host: config.smtpHost,
      port: 465,
      secure: true,
      auth: { user: config.smtpUser, pass: config.smtpPass },
      pool: true,
    })
  : null;

// Lève une erreur si l'envoi échoue ou si SMTP_USER / SMTP_PASS manquent.
export async function sendEmail({ to, subject, html, headers, replyTo }) {
  if (!transport) throw new Error("SMTP non configuré (SMTP_USER et SMTP_PASS)");
  await transport.sendMail({ from: `AEGC <${config.smtpUser}>`, to, subject, html, headers, replyTo });
}
