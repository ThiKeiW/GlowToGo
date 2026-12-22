import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

export const apiLimiter = rateLimit({
  windowMs: env.apiRateLimitWindowMinutes * 60 * 1000,
  limit: env.apiRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, try later" },
});

export const loginLimiter = rateLimit({
  windowMs: env.loginWindowMinutes * 60 * 1000,
  limit: env.loginMaxAttempts,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts, try later" },
});
