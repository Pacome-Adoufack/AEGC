// Ordre et libellés des pôles dans l'organigramme (la direction n'a pas de pôle).
export const POLE_KEYS = ["poleFinance", "poleCommunication", "poleCouncil"];

// Anciennes adresses des pages de profil -> nouvelle adresse.
export const LEGACY_PATHS = {
  "/president": "president",
  "/vice president": "vice-president",
  "/secretaire general": "secretary-general",
  "/tresorier": "treasurer",
  "/commissaire aux comptes": "auditor",
  "/responsable GRH": "hr-manager",
  "/communication one": "communications",
  "/charges des projets": "projects",
  "/relations exterieures": "external-relations",
  "/responsable des affaires administratives et diplomatiques": "administrative-affairs",
  "/censeur one": "censor-1",
  "/censeur two": "censor-2",
  "/conseiller one": "advisor-1",
  "/conseiller two": "advisor-2"
};


export const profilePath = (member) => `/organigrame/${member.slug}`;
