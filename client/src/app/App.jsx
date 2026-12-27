import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api } from "../services/api.js";
import SearchBox from "../components/common/SearchBox.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import { readSession, usePreferences, writeSession } from "../context/PreferencesContext.jsx";
import { useGeolocation } from "../hooks/useGeolocation.js";
import { Sun, Moon, MapPinned } from "lucide-react";

function AppLayout() {
  const { preferences, setPreference, recent, addRecent } = usePreferences();
  const { locate, loading: locating, error: locationError, clearError } = useGeolocation();
  const [selectedCity, setSelectedCity] = useState(() => {
    const city = readSession("aetherly.city", null);
    return city?.name === "Current location" ? null : city;
  });
  const [detecting, setDetecting] = useState(!selectedCity);
  const [detectionError, setDetectionError] = useState(false);
  useEffect(() => { if (selectedCity) writeSession("aetherly.city", selectedCity); }, [selectedCity]);

  useEffect(() => {
    if (selectedCity) return undefined;
    const controller = new AbortController();
    api("/location/automatic", { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setSelectedCity((city) => city ?? data);
    }).catch(() => { if (!controller.signal.aborted) setDetectionError(true); }).finally(() => { if (!controller.signal.aborted) setDetecting(false); });
    return () => controller.abort();
  }, []);

  const selectCity = (city) => {
    const selected = { ...city, id: String(city.id ?? `${city.latitude.toFixed(3)}:${city.longitude.toFixed(3)}`) };
    setSelectedCity(selected);
    setDetectionError(false);
    addRecent(selected);
    clearError();
  };

  const selectCurrentLocation = async () => {
    const city = await locate();
    if (city) selectCity(city);
  };

  return (
    <div className="app-shell">
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-start">
            <span className="brand-mark"><img src="/aetherly-mark.svg" alt="" /></span>
            <div className="page-context"><span className="context-overline">YOUR WEATHER, AT A GLANCE</span><h1>Aetherly<span className="context-period">.</span></h1></div>
          </div>
          <div className="topbar-tools">
            <SearchBox onSelect={selectCity} recent={recent} />
            <button className={`icon-button location-button ${locating ? "is-loading" : ""}`} onClick={selectCurrentLocation} disabled={locating} title="Use your location for local weather" aria-label={locating ? "Finding your location" : "Use your current location for local weather"}><MapPinned size={18} /></button>
            <div className="unit-switch" role="group" aria-label="Temperature units">
              <button onClick={() => setPreference("unit", "celsius")} aria-pressed={preferences.unit === "celsius"}>°C</button>
              <span aria-hidden="true" />
              <button onClick={() => setPreference("unit", "fahrenheit")} aria-pressed={preferences.unit === "fahrenheit"}>°F</button>
            </div>
            <button className="icon-button theme-button" onClick={() => setPreference("theme", preferences.theme === "light" ? "dark" : "light")} title={`Switch to ${preferences.theme === "light" ? "dark" : "light"} theme`} aria-label={`Switch to ${preferences.theme === "light" ? "dark" : "light"} theme`}>{preferences.theme === "light" ? <Moon size={18} /> : <Sun size={18} />}</button>
          </div>
        </header>
        {locationError && <div className="location-notice" role="status"><MapPinned size={16} /><span>{locationError}</span><button className="notice-dismiss" onClick={clearError} aria-label="Dismiss location message">×</button></div>}
        <div className="page-content">
          <Routes>
            <Route path="/" element={selectedCity ? <Dashboard location={selectedCity} onSelectLocation={selectCity} /> : <div className="loading-state" role="status">{detecting ? "Detecting your location…" : detectionError ? "Search for a city or use device location to see the weather." : "Choose a city to see the weather."}</div>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() { return <AppLayout />; }
