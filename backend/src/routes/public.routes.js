import { Router } from "express";
import { listBrands, listTypes, listProducts, getProduct } from "../controllers/catalog.controller.js";

export const publicRouter = Router();

publicRouter.get("/brands", listBrands);
publicRouter.get("/types", listTypes);
publicRouter.get("/products", listProducts);
publicRouter.get("/products/:id", getProduct);
