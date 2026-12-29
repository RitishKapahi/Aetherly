import express from "express";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { randomUUID } from "node:crypto";
import weatherRoutes from "./routes/weather.js";

const app = express();
app.disable("x-powered-by");
if (process.env.VERCEL) app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
if (process.env.CLIENT_ORIGIN) {
  app.use(cors({ origin: process.env.CLIENT_ORIGIN.split(",").map((value) => value.trim()), credentials: true }));
}
app.use(express.json({ limit: "16kb" }));
app.use((req, res, next) => { req.id = randomUUID(); res.set("X-Request-Id", req.id); next(); });
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 180, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/api/health", (_req, res) => res.json({ data: { status: "ok" } }));
app.get("/healthz", (_req, res) => res.status(200).json({ status: "ok" }));
app.get("/readyz", (_req, res) => res.status(200).json({ status: "ready" }));
app.use("/api", weatherRoutes);

app.use((req, res) => res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.path}` } }));
app.use((error, _req, res, _next) => {
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error("API error:", error.message);
  res.status(status).json({ error: { message: status >= 500 ? (error.publicMessage || "An unexpected server error occurred.") : error.message } });
});

export default app;
