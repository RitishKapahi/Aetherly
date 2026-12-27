import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PreferencesProvider, usePreferences } from "./PreferencesContext.jsx";

function Controls() {
  const { preferences, setPreference } = usePreferences();
  return <button onClick={() => setPreference("unit", "fahrenheit")}>{preferences.unit}</button>;
}

afterEach(() => { localStorage.clear(); vi.unstubAllGlobals(); });

it("stores local preferences", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: { authenticated: false } }) }));
  render(<PreferencesProvider><Controls /></PreferencesProvider>);
  fireEvent.click(screen.getByRole("button", { name: "celsius" }));
  await waitFor(() => expect(JSON.parse(localStorage.getItem("aetherly.preferences")).unit).toBe("fahrenheit"));
});
