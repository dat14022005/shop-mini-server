import { Router } from "express";
import * as Product from "../controllers/product.controller.js";
import { validate } from "../middlewares/validate.js";
import { idParamSchema, productQuerySchema, productSchema, stockBodySchema } from "../validators/product.schema.js";

const router = Router();
const validateId = validate(idParamSchema, "params");

router.get("/", validate(productQuerySchema, "query"), Product.getAll);
router.get("/:id", validateId, Product.getById);
router.post("/", validate(productSchema), Product.create);
router.put("/:id", validateId, validate(productSchema), Product.update);
router.patch("/:id/stock", validateId, validate(stockBodySchema), Product.updateStock);
router.delete("/:id", validateId, Product.remove);
export default router;
