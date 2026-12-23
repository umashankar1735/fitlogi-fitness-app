const DEFAULT_PROD_API = "https://fitlogi-api.onrender.com";
const DEFAULT_LOCAL_API = "http://localhost:5001";

function readApiParamFromUrl() {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const fromSearch = searchParams.get("api");
    if (fromSearch) return fromSearch;

    const hash = window.location.hash || "";
    const qIdx = hash.indexOf("?");
    if (qIdx !== -1) {
      const hashParams = new URLSearchParams(hash.slice(qIdx + 1));
      return hashParams.get("api");
    }
  } catch {
    return null;
  }
  return null;
}

export function resolveApiBase() {
  const override = readApiParamFromUrl();
  if (override && /^https?:\/\//i.test(override)) {
    const cleaned = override.replace(/\/+$/, "");
    localStorage.setItem("fitlogi_api_base", cleaned);
    return cleaned;
  }

  const stored = localStorage.getItem("fitlogi_api_base");
  if (stored && /^https?:\/\//i.test(stored)) {
    return stored.replace(/\/+$/, "");
  }

  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL.replace(/\/+$/, "");
  }

  const host = typeof window !== "undefined" ? window.location.hostname : "";
  if (host === "localhost" || host === "127.0.0.1") {
    return DEFAULT_LOCAL_API;
  }

  return DEFAULT_PROD_API;
}

export const API_BASE = resolveApiBase();

export function getActiveUserId(fallback = null) {
  try {
    const userObj = JSON.parse(localStorage.getItem("user") || "null");
    if (userObj?.user?.id) return String(userObj.user.id);
    if (userObj?.id) return String(userObj.id);
  } catch {
    // ignore malformed storage
  }
  const storedId = localStorage.getItem("userId");
  return storedId || fallback;
}

export function setActiveUserId(userId) {
  if (userId) {
    localStorage.setItem("userId", String(userId));
  } else {
    localStorage.removeItem("userId");
  }
}
