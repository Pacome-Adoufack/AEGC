import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { profilePath, POLE_KEYS } from "../../data/boardMembers";
import { useBoard } from "../../utils/board";
import PortraitLightbox from "../common/PortraitLightbox";
import "../../styles/OrgChart.css";

const initials = (name) =>
  name.replace(/^Dr\.?\s+/i, "").split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

// Toute la carte mène au profil, sauf la photo qui s'agrandit.
function Card({ member, featured, onZoom }) {
  const { t } = useTranslation();
  return (
    <div className={`oc-card${featured ? " oc-card--featured" : ""}`}>
      {member.photo ? (
        <button
          type="button"
          className="oc-avatar oc-avatar--zoom"
          onClick={() => onZoom(member)}
          aria-label={t("organization.enlargePhoto", { name: member.name })}
        >
          <img src={member.photo} alt="" loading="lazy" />
        </button>
      ) : (
        <span className="oc-avatar" aria-hidden="true">{initials(member.name)}</span>
      )}
      <Link to={profilePath(member)} className="oc-body">
        <span className="oc-role">{member.role}</span>
        <span className="oc-name">{member.name}</span>
        <span className="oc-title">{member.title}</span>
      </Link>
    </div>
  );
}

const OrgChart = () => {
  const { t } = useTranslation();
  const { members } = useBoard();
  const [zoomed, setZoomed] = useState(null);

  if (!members) return <div className="oc-page oc-loading">{t("membership.loading")}</div>;

  const inSection = (key) => members.filter((m) => m.section === key);
  const presidents = inSection("president");
  const executives = inSection("direction");
  const poles = POLE_KEYS.map((key) => ({ key, members: inSection(key) })).filter((p) => p.members.length);

  return (
    <div className="oc-page">
      <h1 className="oc-heading">{t("organization.title")}</h1>

      <div className="oc-tree">
        {presidents.length > 0 && (
          <div className="oc-top">
            {presidents.map((m) => <Card key={m.slug} member={m} featured onZoom={setZoomed} />)}
          </div>
        )}

        {executives.length > 0 && (
          <div className="oc-row oc-row--exec">
            {executives.map((m) => (
              <div key={m.slug} className="oc-branch"><Card member={m} onZoom={setZoomed} /></div>
            ))}
          </div>
        )}

        {poles.length > 0 && (
          <div className="oc-row oc-row--poles">
            {poles.map((pole) => (
              <section key={pole.key} className="oc-branch oc-pole">
                <h2 className="oc-pole-title">{t(`organization.${pole.key}`)}</h2>
                <div className="oc-pole-list">
                  {pole.members.map((m) => <Card key={m.slug} member={m} onZoom={setZoomed} />)}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {zoomed && (
        <PortraitLightbox src={zoomed.photo} caption={zoomed.name} onClose={() => setZoomed(null)} />
      )}
    </div>
  );
};

export default OrgChart;
