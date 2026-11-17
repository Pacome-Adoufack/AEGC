import React from "react";
import { Link } from "react-router-dom";
import "../../styles/Development.css";
import { useTranslation } from "react-i18next";

// Page d'attente des rubriques pas encore publiées (revues, journal).
const Development = () => {
  const { t } = useTranslation();

  return (
    <main className="dev-page">
      <div className="dev-card">
        <p className="dev-eyebrow">{t("development.eyebrow")}</p>
        <h1>{t("development.title")}</h1>
        <p className="dev-text">{t("development.text")}</p>
        <div className="dev-links">
          <Link to="/working-papers" className="dev-link-primary">{t("development.workingPapers")}</Link>
          <Link to="/home" className="dev-link-secondary">{t("development.home")}</Link>
        </div>
      </div>
    </main>
  );
};

export default Development;
