import fs from "fs";
import mysql from "mysql2/promise";
import { env } from "./env.js";

function buildSsl() {
  if (!env.db.ssl) return undefined;
  const ssl = { minVersion: "TLSv1.2", rejectUnauthorized: true };
  if (env.db.sslCa && fs.existsSync(env.db.sslCa)) {
    ssl.ca = fs.readFileSync(env.db.sslCa, "utf8");
  }
  return ssl;
}

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  user: env.db.user,
  password: env.db.password,
  waitForConnections: true,
  connectionLimit: 10,
  ssl: buildSsl(),
  allowPublicKeyRetrieval: env.db.allowPublicKeyRetrieval,
});
