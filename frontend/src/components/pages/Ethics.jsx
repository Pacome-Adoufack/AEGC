import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "../../styles/Development.css";

// Page d'attente : le texte de la charte doit être fourni par l'association.
function Ethics() {
  const { t } = useTranslation();
  return (
    <main className="dev-page">
      <div className="dev-card">
        <p className="dev-eyebrow">{t("development.eyebrow")}</p>
        <h1>{t("ethics.title")}</h1>
        <p className="dev-text">{t("ethics.comingSoon")}</p>
        <div className="dev-links">
          <Link to="/contact" className="dev-link-primary">{t("ethics.contact")}</Link>
          <Link to="/home" className="dev-link-secondary">{t("development.home")}</Link>
        </div>
      </div>
    </main>
  );
}

export default Ethics;
