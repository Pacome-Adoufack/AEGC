import React from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { memberBySlug } from "../../data/boardMembers";
import "../../styles/Member.css";

// **gras** dans les biographies
const renderInline = (line) =>
  line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );

// Page de profil d'un membre du bureau, alimentée par data/boardMembers.js.
export default function MemberProfile() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const member = memberBySlug(slug);
  const lang = i18n.resolvedLanguage?.startsWith("en") ? "en" : "fr";

  if (!member) {
    return (
      <div className="relation-container">
        <div className="relation-card">
          <Link to="/organigrame" className="relation-back">&larr; {t("organization.backToChart")}</Link>
          <p>{t("organization.notFound")}</p>
        </div>
      </div>
    );
  }

  const paragraphs = member.bio ? member.bio.split("\n") : [];

  return (
    <div className="relation-container">
      <div className="relation-card">
        <Link to="/organigrame" className="relation-back">&larr; {t("organization.backToChart")}</Link>
        <h1 className="relation-title">{t(`organization.${member.role}`)}</h1>
        {member.photo && (
          <img src={member.photo} alt={member.name} className="relation-image" />
        )}
        <p className="relation-name">{member.name}</p>
        <p className="relation-subtitle">{member.title[lang]}</p>

        {paragraphs.length === 0 ? (
          <p className="relation-description relation-empty">{t("organization.noBio")}</p>
        ) : (
          <>
            {paragraphs.map((p, i) => (
              <p key={i} className="relation-description">{renderInline(p)}</p>
            ))}
            {lang === "en" && <p className="relation-note">{t("organization.frenchOnly")}</p>}
          </>
        )}

        {member.cv && (
          <div className="relation-download">
            <a href={member.cv} download className="relation-button">
              {t("organization.downloadCv")}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
