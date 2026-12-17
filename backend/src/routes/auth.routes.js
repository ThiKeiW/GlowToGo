import { Router } from "express";
import { login, logout, me } from "../controllers/auth.controller.js";
import { requireAdmin } from "../middlewares/auth.js";
import { loginLimiter } from "../middlewares/rateLimit.js";

export const authRouter = Router();

authRouter.post("/login", loginLimiter, login);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAdmin, me);
