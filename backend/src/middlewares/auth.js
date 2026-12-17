import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { httpError } from "./error.js";

export function requireAdmin(req, _res, next) {
  const token = req.cookies?.[env.adminCookieName];
  if (!token) return next(httpError(401, "Unauthorized"));
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.admin = { id: payload.sub, usuario: payload.usuario };
    next();
  } catch {
    next(httpError(401, "Unauthorized"));
  }
}

export function signAdmin(admin) {
  return jwt.sign({ sub: admin.id, usuario: admin.usuario }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
  };
}
