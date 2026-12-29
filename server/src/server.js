import "dotenv/config";
import app from "./app.js";

const port = Number(process.env.PORT) || 4000;
const server = app.listen(port, () => console.log(`Aetherly API listening on port ${port}`));
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => server.close((error) => { if (error) { console.error("Shutdown failed:", error.message); process.exitCode = 1; } }));
