import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import PortraitLightbox from "./PortraitLightbox";
import { AVATAR_CHANGED_EVENT, fetchAvatarUrl } from "../../utils/avatar";

// Photo de profil du membre connecté ; `fallback` s'affiche tant qu'il n'y en a pas.
// `zoomName` (le nom à afficher en légende) permet de l'agrandir au clic.
export default function Avatar({ size = 32, fallback = null, className = "", zoomName = "" }) {
  const { t } = useTranslation();
  const [url, setUrl] = useState(null);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    let current = null;
    let cancelled = false;
    const load = async () => {
      const next = await fetchAvatarUrl();
      if (cancelled) { if (next) URL.revokeObjectURL(next); return; }
      if (current) URL.revokeObjectURL(current);
      current = next;
      setUrl(next);
    };
    load();
    window.addEventListener(AVATAR_CHANGED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(AVATAR_CHANGED_EVENT, load);
      if (current) URL.revokeObjectURL(current);
    };
  }, []);

  if (!url) return fallback;
  const image = (
    <img
      src={url}
      alt=""
      className={className}
      style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", display: "block" }}
    />
  );
  if (!zoomName) return image;
  return (
    <>
      <button
        type="button"
        onClick={() => setZoomed(true)}
        aria-label={t("organization.enlargePhoto", { name: zoomName })}
        style={{ flex: "none", padding: 0, border: 0, borderRadius: "50%", background: "none", cursor: "zoom-in" }}
      >
        {image}
      </button>
      {zoomed && <PortraitLightbox src={url} caption={zoomName} onClose={() => setZoomed(false)} />}
    </>
  );
}
