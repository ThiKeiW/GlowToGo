import { Router } from "express";
import { requireAdmin } from "../middlewares/auth.js";
import * as admin from "../controllers/admin.controller.js";

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get("/brands", admin.listBrands);
adminRouter.post("/brands", admin.createBrand);
adminRouter.put("/brands/:id", admin.updateBrand);
adminRouter.delete("/brands/:id", admin.deleteBrand);

adminRouter.get("/types", admin.listTypes);
adminRouter.post("/types", admin.createType);
adminRouter.put("/types/:id", admin.updateType);
adminRouter.delete("/types/:id", admin.deleteType);

adminRouter.get("/products", admin.listProducts);
adminRouter.post("/products", admin.createProduct);
adminRouter.post("/products/bundle", admin.createProductBundle);
adminRouter.put("/products/:id", admin.updateProduct);
adminRouter.delete("/products/:id", admin.deleteProduct);

adminRouter.get("/products/:id/variants", admin.listVariants);
adminRouter.post("/products/:id/variants", admin.createVariant);
adminRouter.put("/variants/:id", admin.updateVariant);
adminRouter.delete("/variants/:id", admin.deleteVariant);

adminRouter.post("/variants/:id/images", admin.addImage);
adminRouter.put("/images/:id", admin.updateImage);
adminRouter.delete("/images/:id", admin.deleteImage);
