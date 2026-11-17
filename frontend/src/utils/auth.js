// Le jeton est dans localStorage (« rester connecté ») ou sessionStorage.
export const AUTH_CHANGED_EVENT = "aegc:avatar-changed";

const announce = () => window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));

export const getAuthToken = () => localStorage.getItem("token") || sessionStorage.getItem("token");

export const setAuthToken = (token, rememberMe = false) => {
  const keep = rememberMe ? localStorage : sessionStorage;
  const drop = rememberMe ? sessionStorage : localStorage;
  keep.setItem("token", token);
  drop.removeItem("token");
  announce();
};

export const removeAuthToken = () => {
  localStorage.removeItem("token");
  sessionStorage.removeItem("token");
  announce();
};

export const hasAuthToken = () => !!getAuthToken();

export const getAuthHeaders = () => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  hasAuthToken,
  getAuthHeaders,
};
