import { Router } from "express";
import * as Order from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.js";
import { orderQuerySchema, orderSchema, orderStatusSchema } from "../validators/order.schema.js";
import { idParamSchema } from "../validators/product.schema.js";

const router = Router();
router.get("/", validate(orderQuerySchema, "query"), Order.getAll);
router.post("/", validate(orderSchema), Order.create);
router.get("/:id", validate(idParamSchema, "params"), Order.getById);
router.patch("/:id/status", validate(idParamSchema, "params"), validate(orderStatusSchema), Order.updateStatus);
export default router;
