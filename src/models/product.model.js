import pool from "../config/db.js";

const SELECT_PRODUCT = `
  SELECT p.id, p.name, p.price, p.image_url AS image, p.description, p.stock,
         p.category_id AS categoryId, c.name AS category
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

const ORDER_BY = {
  newest: "p.id DESC",
  price_asc: "p.price ASC, p.id DESC",
  price_desc: "p.price DESC, p.id DESC",
};

export async function findAll({ keyword, categoryId, sort, page, limit }) {
  const conditions = [];
  const params = [];
  if (keyword) {
    conditions.push("p.name LIKE ?");
    params.push(`%${keyword}%`);
  }
  if (categoryId) {
    conditions.push("p.category_id = ?");
    params.push(categoryId);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const offset = (page - 1) * limit;
  const [items] = await pool.execute(
    `${SELECT_PRODUCT} ${where} ORDER BY ${ORDER_BY[sort]} LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );
  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM products p ${where}`,
    params,
  );

  return { items, total, page, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function findById(id) {
  const [[product]] = await pool.execute(`${SELECT_PRODUCT} WHERE p.id = ?`, [id]);
  return product;
}

export async function create({ name, price, image, description, stock, categoryId }) {
  const [result] = await pool.execute(
    `INSERT INTO products (name, price, image_url, description, stock, category_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, price, image, description, stock, categoryId],
  );
  return findById(result.insertId);
}

export async function update(id, { name, price, image, description, stock, categoryId }) {
  const [result] = await pool.execute(
    `UPDATE products SET name = ?, price = ?, image_url = ?, description = ?, stock = ?, category_id = ?
     WHERE id = ?`,
    [name, price, image, description, stock, categoryId, id],
  );
  return result.affectedRows ? findById(id) : undefined;
}

export async function updateStock(id, stock) {
  const [result] = await pool.execute("UPDATE products SET stock = ? WHERE id = ?", [stock, id]);
  return result.affectedRows ? findById(id) : undefined;
}

export async function remove(id) {
  const [result] = await pool.execute("DELETE FROM products WHERE id = ?", [id]);
  return result.affectedRows > 0;
}
