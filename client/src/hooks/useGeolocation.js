import { useState } from "react";

export function useGeolocation() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const locate = () => new Promise((resolve) => {
    if (!navigator.geolocation) {
      setError("This browser does not support location access. You can still search for a city.");
      resolve(null);
      return;
    }
    setLoading(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const url = new URL("https://api.bigdatacloud.net/data/reverse-geocode-client");
          url.searchParams.set("latitude", String(coords.latitude));
          url.searchParams.set("longitude", String(coords.longitude));
          url.searchParams.set("localityLanguage", "en");
          const response = await fetch(url, { signal: AbortSignal.timeout(7000) });
          if (!response.ok) throw new Error("Location lookup failed");
          const place = await response.json();
          const name = place.city || place.locality;
          if (!name) throw new Error("Location name unavailable");
          resolve({ id: `location:${coords.latitude.toFixed(3)}:${coords.longitude.toFixed(3)}`, name, country: place.countryName || "", latitude: coords.latitude, longitude: coords.longitude, timezone: "auto" });
        } catch {
          setError("Could not find your city name. Please try again or search for a city.");
          resolve(null);
        } finally {
        setLoading(false);
        }
      },
      (reason) => {
        setLoading(false);
        setError(reason.code === 1 ? "Location access was declined. Search for a city instead." : "Could not determine your location. Please try again or search for a city.");
        resolve(null);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  });

  return { locate, loading, error, clearError: () => setError("") };
}
