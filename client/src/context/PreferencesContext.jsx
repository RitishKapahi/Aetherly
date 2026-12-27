import { createContext, useContext, useEffect, useMemo, useState } from "react";

const PreferencesContext = createContext(null);
const DEFAULTS = { unit: "celsius", theme: "light" };

export function readSession(key, fallback) {
  try {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch { return fallback; }
}

export function writeSession(key, value) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be disabled. */ }
}

export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(() => ({ ...DEFAULTS, ...readSession("aetherly.preferences", {}) }));
  const [recent, setRecent] = useState(() => readSession("aetherly.recent", []));
  useEffect(() => { document.documentElement.dataset.theme = preferences.theme; }, [preferences.theme]);
  useEffect(() => { writeSession("aetherly.preferences", preferences); }, [preferences]);
  useEffect(() => { writeSession("aetherly.recent", recent); }, [recent]);
  const setPreference = (key, value) => setPreferences((current) => ({ ...current, [key]: value }));
  const addRecent = (city) => setRecent((current) => {
    const normalized = { ...city, id: String(city.id ?? `${city.latitude.toFixed(3)}:${city.longitude.toFixed(3)}`) };
    return [normalized, ...current.filter((item) => item.id !== normalized.id)].slice(0, 6);
  });
  const value = useMemo(() => ({ preferences, setPreference, recent, addRecent }), [preferences, recent]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used inside PreferencesProvider");
  return value;
}
