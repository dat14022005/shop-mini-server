import pool from "../config/db.js";

export async function findAll() {
  const [categories] = await pool.execute("SELECT id, name FROM categories ORDER BY name");
  return categories;
}
