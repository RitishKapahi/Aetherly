import { isIP } from "node:net";

export async function locateVisitor(address) {
  const ip = String(address ?? "").replace(/^::ffff:/, "");
  if (!isIP(ip) || ip === "::1" || /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) || /^(fc|fd|fe80:)/i.test(ip)) throw new Error("Public visitor IP unavailable");
  const url = new URL(`https://ipwho.is/${encodeURIComponent(ip)}`);
  url.searchParams.set("fields", "success,city,country,latitude,longitude,timezone");
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error("Location lookup unavailable");
  const data = await response.json();
  if (!data.success || !data.city || !Number.isFinite(data.latitude) || Math.abs(data.latitude) > 90 || !Number.isFinite(data.longitude) || Math.abs(data.longitude) > 180) throw new Error("Location lookup unavailable");
  return { id: `ip:${data.latitude}:${data.longitude}`, name: data.city, country: data.country ?? "", latitude: data.latitude, longitude: data.longitude, timezone: data.timezone?.id ?? "auto" };
}
