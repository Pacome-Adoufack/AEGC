// Les webinaires créés depuis l'administration enregistrent la date au format
// AAAA-MM-JJ. Les anciens ont un texte libre (« Mardi, 30 décembre 2025 »), laissé tel quel.
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

// Décalage de Paris (+1 l'hiver, +2 l'été) à un instant donné, en minutes.
const parisOffsetMinutes = (instant) => {
  const part = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Paris", timeZoneName: "shortOffset" })
    .formatToParts(instant)
    .find((p) => p.type === "timeZoneName").value; // « GMT+1 »
  return Number(part.replace("GMT", "") || 0) * 60;
};

// Instant de début : la date à l'heure de Paris, pour que le décompte soit juste partout.
export const activityStart = ({ date, timeParis }) => {
  if (!ISO_DAY.test(date)) return new Date(date);
  const [y, m, d] = date.split("-").map(Number);
  const [h, min] = (/^\d{1,2}:\d{2}$/.test(timeParis) ? timeParis : "00:00").split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, min);
  return new Date(guess - parisOffsetMinutes(new Date(guess)) * 60000);
};

export const formatActivityDate = (date, locale = "fr-FR") =>
  ISO_DAY.test(date)
    ? new Date(`${date}T12:00:00Z`).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    : date;

// Heure de Yaoundé (UTC+1 toute l'année) correspondant à l'heure de Paris saisie.
export const yaoundeTime = (date, timeParis) => {
  if (!ISO_DAY.test(date) || !/^\d{1,2}:\d{2}$/.test(timeParis)) return "";
  return new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Douala", hour: "2-digit", minute: "2-digit" })
    .format(activityStart({ date, timeParis }));
};
