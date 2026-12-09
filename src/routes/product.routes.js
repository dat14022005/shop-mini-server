import { Router } from "express";
import {
  getAll, getById, create, update, updateStock, remove,
} from "../controllers/product.controller.js";

const router = Router();

router.get("/", getAll);
router.get("/:id", getById);
router.post("/", create);
router.put("/:id", update);
router.patch("/:id/stock", updateStock);
router.delete("/:id", remove);

export default router;
