import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import FellowshipCalls from "../fellowship/FellowshipCalls";
import ProgramOverview from "../fellowship/ProgramOverview";
import "@/styles/wp-base.css";
import "@/styles/wp-list.css";
import "../../styles/Bourse.css";

// Page Bourse, même mise en page que Working Papers : bandeau, onglets, contenu.
// Deux parties : comprendre le programme AREF, puis voir les appels et candidater.
export const Bourse = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  // Un lien vers un appel précis (?appel=…) ou ?onglet=appels ouvre directement la 2e partie.
  const [tab, setTab] = useState(
    searchParams.get("appel") || searchParams.get("onglet") === "appels" ? "appels" : "programme",
  );

  const show = (next) => {
    setTab(next);
    setSearchParams(next === "appels" ? { onglet: "appels" } : {}, { replace: true });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="working-papers-container">
      <div className="wp-hero">
        <div className="wp-hero-content">
          <span className="wp-hero-eyebrow">AEGC Research Fellows</span>
          <h1>{t("bourse.title")}</h1>
          <p>{t("bourse.subtitle")}</p>
        </div>
      </div>

      <div className="wp-tabs-bar">
        <div className="wp-tabs-inner" role="tablist" aria-label="Bourses AREF">
          <button role="tab" aria-selected={tab === "programme"} className={`wp-tab ${tab === "programme" ? "active" : ""}`} onClick={() => show("programme")}>
            Le programme
          </button>
          <button role="tab" aria-selected={tab === "appels"} className={`wp-tab ${tab === "appels" ? "active" : ""}`} onClick={() => show("appels")}>
            Appels et candidature
          </button>
        </div>
      </div>

      <div className="wp-tab-content-area">
        {tab === "programme" ? <ProgramOverview onSeeCalls={() => show("appels")} /> : <FellowshipCalls />}
      </div>
    </div>
  );
};
