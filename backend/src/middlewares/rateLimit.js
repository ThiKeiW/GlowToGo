import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

export const loginLimiter = rateLimit({
  windowMs: env.loginWindowMinutes * 60 * 1000,
  max: env.loginMaxAttempts,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts, try later" },
});
