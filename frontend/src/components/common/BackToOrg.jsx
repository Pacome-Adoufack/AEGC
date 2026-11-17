import "../../styles/Member.css";
import { Link } from "react-router-dom";

// Lien de retour affiché en haut des pages de profil des membres du bureau.
export default function BackToOrg() {
  return (
    <Link to="/organigrame" className="relation-back">
      &larr; Retour à l&apos;organigramme
    </Link>
  );
}
