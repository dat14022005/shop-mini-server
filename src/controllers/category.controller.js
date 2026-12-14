import { findAll } from "../models/category.model.js";

export async function getAll(req, res) {
  res.json(await findAll());
}
