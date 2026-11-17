import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BOARD_MEMBERS, POLE_KEYS, profilePath } from "../../data/boardMembers";
import "../../styles/OrgChart.css";

const PRESIDENT = BOARD_MEMBERS.find((m) => m.slug === "president");
const EXECUTIVES = BOARD_MEMBERS.filter((m) => ["vice-president", "secretary-general"].includes(m.slug));
const POLES = POLE_KEYS.map((key) => ({ key, members: BOARD_MEMBERS.filter((m) => m.pole === key) }));

const initials = (name) =>
  name.replace(/^Dr\.?\s+/i, "").split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

function Card({ member, featured }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage?.startsWith("en") ? "en" : "fr";
  return (
    <Link to={profilePath(member)} className={`oc-card${featured ? " oc-card--featured" : ""}`}>
      <span className="oc-avatar" aria-hidden="true">
        {member.photo ? <img src={member.photo} alt="" loading="lazy" /> : initials(member.name)}
      </span>
      <span className="oc-body">
        <span className="oc-role">{t(`organization.${member.role}`)}</span>
        <span className="oc-name">{member.name}</span>
        <span className="oc-title">{member.title[lang]}</span>
      </span>
    </Link>
  );
}

const OrgChart = () => {
  const { t } = useTranslation();
  return (
    <div className="oc-page">
      <h1 className="oc-heading">{t("organization.title")}</h1>

      <div className="oc-tree">
        <div className="oc-top"><Card member={PRESIDENT} featured /></div>

        <div className="oc-row oc-row--exec">
          {EXECUTIVES.map((m) => (
            <div key={m.slug} className="oc-branch"><Card member={m} /></div>
          ))}
        </div>

        <div className="oc-row oc-row--poles">
          {POLES.map((pole) => (
            <section key={pole.key} className="oc-branch oc-pole">
              <h2 className="oc-pole-title">{t(`organization.${pole.key}`)}</h2>
              <div className="oc-pole-list">
                {pole.members.map((m) => <Card key={m.slug} member={m} />)}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrgChart;
