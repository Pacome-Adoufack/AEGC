import { useEffect, useState } from "react";
import { AVATAR_CHANGED_EVENT, fetchAvatarUrl } from "../../utils/avatar";

// Photo de profil du membre connecté ; `fallback` s'affiche tant qu'il n'y en a pas.
export default function Avatar({ size = 32, fallback = null, className = "" }) {
  const [url, setUrl] = useState(null);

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
  return (
    <img
      src={url}
      alt=""
      className={className}
      style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", display: "block" }}
    />
  );
}
