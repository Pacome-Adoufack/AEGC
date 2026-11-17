import { API_BASE_URL } from "../components/Url";
import { getAuthToken, AUTH_CHANGED_EVENT } from "./auth";

// Émis quand la photo ou la session change : les Avatar se rechargent.
export const AVATAR_CHANGED_EVENT = AUTH_CHANGED_EVENT;

// La photo n'est servie qu'avec le jeton du membre : on la récupère en blob.
// `no-store` : le cache HTTP ignore l'en-tête Authorization et mélangerait les comptes.
export async function fetchAvatarUrl() {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/user/avatar`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return URL.createObjectURL(await res.blob());
  } catch {
    return null;
  }
}

// Recadre au centre en carré et réduit à 512 px : fichier léger, métadonnées EXIF supprimées.
export function resizeToSquareJpeg(file, size = 512) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = Math.min(size, side);
      canvas.getContext("2d").drawImage(
        img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height,
      );
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("conversion"))), "image/jpeg", 0.88);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("image")); };
    img.src = url;
  });
}

export async function uploadAvatar(file) {
  const blob = await resizeToSquareJpeg(file);
  const body = new FormData();
  body.append("avatar", blob, "avatar.jpg");
  const res = await fetch(`${API_BASE_URL}/api/user/avatar`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${getAuthToken()}` },
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Envoi impossible");
  window.dispatchEvent(new Event(AVATAR_CHANGED_EVENT));
}

export async function removeAvatar() {
  const res = await fetch(`${API_BASE_URL}/api/user/avatar`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getAuthToken()}` },
  });
  if (!res.ok) throw new Error("Suppression impossible");
  window.dispatchEvent(new Event(AVATAR_CHANGED_EVENT));
}
