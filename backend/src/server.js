import "dotenv/config";
import { pool } from "./config/db.js";
import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { getCatalogSnapshot } from "./services/catalogService.js";

const port = env.port;
const app = createApp();


async function start() {
  app.listen(port, () => {
    console.log(`GlowToGo API listening on port ${port}`);
  });

  try {
    await pool.query("SELECT 1");
    await getCatalogSnapshot().catch(() => {});
  } catch (err) {
    console.error("DB prewarm failed:", err.message);
  }
}

start();
