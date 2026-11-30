import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FaCheck,
  FaEnvelope,
  FaLinkedin,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaWhatsapp,
} from "react-icons/fa";
import { CAMPUS_PHOTOS, LICENSE_URLS } from "../../data/campusPhotos";
import { getAuthToken } from "../../utils/auth";
import "../../styles/Contact.css";
import { API_BASE_URL } from "../Url";

const PHOTO = CAMPUS_PHOTOS[0];
const EMAIL = "info@aegc-web.org";
const PHONES = ["+237 697 88 17 82", "+237 655 17 67 94", "+33 6 84 21 50 39"];
const WHATSAPP_URL = "https://whatsapp.com/channel/0029VaiK9Uh9MF98zYaAId36";
const LINKEDIN_URL = "https://www.linkedin.com/company/association-des-economistes-et-gestionnaires-du-cameroun/";
const MESSAGE_MAX = 3000;

// Valeurs enregistrées en base et lues dans l'administration : ne pas les renommer.
const SUBJECTS = [
  { value: "support", label: "contact.support" },
  { value: "feedback", label: "contact.feedback" },
  { value: "profile-change", label: "contact.profileChange" },
  { value: "profile-delete", label: "contact.profileDelete" },
  { value: "custom", label: "contact.custom" },
];

// Un membre connecté n'a pas à ressaisir son adresse.
const accountEmail = () => {
  if (!getAuthToken()) return "";
  try {
    return JSON.parse(localStorage.getItem("user") || "{}").email || "";
  } catch {
    return "";
  }
};

const emptyForm = () => ({ email: accountEmail(), subject: "", customSubject: "", message: "" });

const validate = ({ email, subject, customSubject, message }) => {
  const errors = {};
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "contact.invalidEmail";
  if (!subject) errors.subject = "contact.requiredSubject";
  else if (subject === "custom" && !customSubject.trim()) errors.customSubject = "contact.requiredCustom";
  if (!message.trim()) errors.message = "contact.requiredMessage";
  return errors;
};

export default function Contact() {
  const { t } = useTranslation();
  const [data, setData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed

  const change = (field) => (e) => {
    const { value } = e.target;
    setData((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const found = validate(data);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.querySelector(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email.trim(),
          subject: data.subject === "custom" ? data.customSubject.trim() : data.subject,
          message: data.message.trim(),
        }),
      });
      if (!res.ok) throw new Error("refusé");
      setData(emptyForm());
      setStatus("sent");
    } catch {
      // La saisie reste en place pour pouvoir réessayer.
      setStatus("failed");
    }
  };

  const errorProps = (field) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `contact-${field}-error` : undefined,
  });

  const errorText = (field) =>
    errors[field] && (
      <p className="ct-error" id={`contact-${field}-error`}>{t(errors[field])}</p>
    );

  return (
    <main className="ct-page">
      <div className="ct-shell">
        <aside className="ct-aside" style={{ "--ct-photo": `url("${PHOTO.src}")` }}>
          <h1 className="ct-heading">{t("contact.title")}</h1>
          <p className="ct-lead">{t("contact.intro")}</p>

          <ul className="ct-details">
            <li>
              <span className="ct-icon"><FaEnvelope aria-hidden="true" /></span>
              <div>
                <span className="ct-detail-label">{t("contact.emailLabel")}</span>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </div>
            </li>
            <li>
              <span className="ct-icon"><FaPhoneAlt aria-hidden="true" /></span>
              <div>
                <span className="ct-detail-label">{t("contact.phoneLabel")}</span>
                {PHONES.map((phone) => (
                  <a key={phone} href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a>
                ))}
              </div>
            </li>
            <li>
              <span className="ct-icon"><FaMapMarkerAlt aria-hidden="true" /></span>
              <div>
                <span className="ct-detail-label">{t("contact.addressLabel")}</span>
                <span>{t("contact.address")}</span>
              </div>
            </li>
          </ul>

          <div className="ct-social">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              <FaWhatsapp aria-hidden="true" /> {t("contact.whatsapp")}
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
              <FaLinkedin aria-hidden="true" /> LinkedIn
            </a>
          </div>

          {/* Crédit obligatoire (licence de la photo) : ne pas retirer. */}
          <p className="ct-credit">
            <a href={PHOTO.source} target="_blank" rel="noopener noreferrer">{PHOTO.author}</a>
            {" ("}
            <a href={LICENSE_URLS[PHOTO.license]} target="_blank" rel="noopener noreferrer">{PHOTO.license}</a>
            {") via Wikimedia Commons"}
          </p>
        </aside>

        <section className="ct-panel" aria-label={t("contact.formTitle")}>
          {status === "sent" ? (
            <div className="ct-success" role="status">
              <span className="ct-success-mark"><FaCheck aria-hidden="true" /></span>
              <h2>{t("contact.sent")}</h2>
              <p>{t("contact.sentDetail")}</p>
              <button type="button" className="ct-submit" onClick={() => setStatus("idle")}>
                {t("contact.sendAnother")}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h2 className="ct-form-title">{t("contact.formTitle")}</h2>

              <div className="ct-field">
                <label htmlFor="contact-email">{t("contact.email")}</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={data.email}
                  onChange={change("email")}
                  placeholder="jean.dupont@example.com"
                  {...errorProps("email")}
                />
                {errorText("email")}
              </div>

              <fieldset className="ct-field" {...errorProps("subject")}>
                <legend>{t("contact.subject")}</legend>
                <div className="ct-chips">
                  {SUBJECTS.map(({ value, label }) => (
                    <label key={value} className="ct-chip">
                      <input
                        type="radio"
                        name="subject"
                        value={value}
                        checked={data.subject === value}
                        onChange={change("subject")}
                      />
                      <span>{t(label)}</span>
                    </label>
                  ))}
                </div>
                {errorText("subject")}
              </fieldset>

              {data.subject === "custom" && (
                <div className="ct-field">
                  <label htmlFor="contact-custom">{t("contact.customPlaceholder")}</label>
                  <input
                    id="contact-custom"
                    name="customSubject"
                    type="text"
                    maxLength={150}
                    value={data.customSubject}
                    onChange={change("customSubject")}
                    {...errorProps("customSubject")}
                  />
                  {errorText("customSubject")}
                </div>
              )}

              <div className="ct-field">
                <label htmlFor="contact-message">{t("contact.message")}</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={6}
                  maxLength={MESSAGE_MAX}
                  value={data.message}
                  onChange={change("message")}
                  placeholder={t("contact.messagePlaceholder")}
                  {...errorProps("message")}
                />
                <div className="ct-under">
                  {errorText("message")}
                  <span className="ct-count">{data.message.length} / {MESSAGE_MAX}</span>
                </div>
              </div>

              {status === "failed" && <p className="ct-alert" role="alert">{t("contact.sendError")}</p>}

              <button type="submit" className="ct-submit" disabled={status === "sending"}>
                {status === "sending" ? t("contact.sending") : t("contact.send")}
              </button>
            </form>
          )}
        </section>
      </div>

      <p className="contact-dev-credit">
        {t("contact.developedBy")}{" "}
        <a href="https://landry-portfolio.vercel.app/" target="_blank" rel="noopener noreferrer">
          Landry Atikeng
        </a>
      </p>
    </main>
  );
}
