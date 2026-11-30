import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useBoard } from "../../utils/board";
import PortraitLightbox from "../common/PortraitLightbox";
import "../../styles/Member.css";

// **gras** dans les biographies
const renderInline = (line) =>
  line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );

// Page de profil d'un membre du bureau.
export default function MemberProfile() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const { members, lang } = useBoard();
  const [zoomed, setZoomed] = useState(false);
  const member = members?.find((m) => m.slug === slug);

  if (!member) {
    return (
      <div className="relation-container">
        <div className="relation-card">
          <Link to="/organigrame" className="relation-back">&larr; {t("organization.backToChart")}</Link>
          <p>{t(members ? "organization.notFound" : "membership.loading")}</p>
        </div>
      </div>
    );
  }

  const paragraphs = member.bio ? member.bio.split("\n").filter((p) => p.trim()) : [];

  return (
    <div className="relation-container">
      <div className="relation-card">
        <Link to="/organigrame" className="relation-back">&larr; {t("organization.backToChart")}</Link>
        <h1 className="relation-title">{member.role}</h1>
        {member.photo && (
          <button
            type="button"
            className="relation-zoom"
            onClick={() => setZoomed(true)}
            aria-label={t("organization.enlargePhoto", { name: member.name })}
          >
            <img src={member.photo} alt={member.name} className="relation-image" />
          </button>
        )}
        <p className="relation-name">{member.name}</p>
        <p className="relation-subtitle">{member.title}</p>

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
            <a href={member.cv} download target="_blank" rel="noreferrer" className="relation-button">
              {t("organization.downloadCv")}
            </a>
          </div>
        )}
      </div>
      {zoomed && (
        <PortraitLightbox src={member.photo} caption={member.name} onClose={() => setZoomed(false)} />
      )}
    </div>
  );
}
