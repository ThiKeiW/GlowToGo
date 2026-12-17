import bcrypt from "bcryptjs";
import { pool } from "../config/db.js";
import { env } from "../config/env.js";
import { httpError } from "../middlewares/error.js";
import { signAdmin, cookieOptions } from "../middlewares/auth.js";
import { requiredFields } from "../validators/common.js";

export async function login(req, res, next) {
  try {
    requiredFields(req.body, ["usuario", "password"]);
    const { usuario, password } = req.body;
    const [rows] = await pool.query(
      "SELECT id, usuario, password_hash FROM administradores WHERE usuario = ? LIMIT 1",
      [usuario]
    );
    const admin = rows[0];
    if (!admin) throw httpError(401, "Invalid credentials");
    const ok = await bcrypt.compare(password, admin.password_hash);
    if (!ok) throw httpError(401, "Invalid credentials");
    const token = signAdmin(admin);
    res.cookie(env.adminCookieName, token, cookieOptions());
    res.json({ ok: true, admin: { id: admin.id, usuario: admin.usuario } });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req, res) {
  res.clearCookie(env.adminCookieName, { path: "/" });
  res.json({ ok: true });
}

export async function me(req, res) {
  res.json({ admin: req.admin });
}
