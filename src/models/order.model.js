import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

const MAX_ORDER_TOTAL = 4_294_967_295;

const SELECT_ORDER = `
  SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
         total, status, created_at AS createdAt
  FROM orders
`;

export async function findAll({ status }) {
  const filter = status ? "WHERE status = ?" : "";
  const [orders] = await pool.execute(
    `${SELECT_ORDER} ${filter} ORDER BY id DESC`,
    status ? [status] : [],
  );
  return orders;
}

export async function updateStatus(id, status) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[current]] = await connection.execute(
      "SELECT status FROM orders WHERE id = ? FOR UPDATE", [id],
    );
    if (!current) throw new HttpError(404, "Không tìm thấy đơn hàng");
    if (current.status === "cancelled" && status !== "cancelled") {
      throw new HttpError(409, "Không thể đổi trạng thái của đơn hàng đã hủy");
    }

    if (current.status !== status) {
      if (status === "cancelled") {
        const [lines] = await connection.execute(
          "SELECT product_id AS productId, SUM(quantity) AS quantity FROM order_items WHERE order_id = ? GROUP BY product_id ORDER BY product_id",
          [id],
        );
        for (const { productId, quantity } of lines) {
          await connection.execute("UPDATE products SET stock = stock + ? WHERE id = ?", [quantity, productId]);
        }
      }
      await connection.execute("UPDATE orders SET status = ? WHERE id = ?", [status, id]);
    }

    const order = await findById(id, connection);
    await connection.commit();
    return order;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

export async function create({ customerName, phone, address, items }) {
  const quantities = new Map();
  for (const { productId, quantity } of items) {
    quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    let total = 0;
    const lines = [];
    // Khóa sản phẩm theo cùng một thứ tự cho các đơn đặt đồng thời.
    for (const [productId, quantity] of [...quantities].sort(([a], [b]) => a - b)) {
      const [[product]] = await connection.execute(
        "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
        [productId],
      );
      if (!product) throw new HttpError(400, `Sản phẩm #${productId} không tồn tại`);
      if (product.stock < quantity) {
        throw new HttpError(409, `"${product.name}" chỉ còn ${product.stock} sản phẩm`);
      }

      total += product.price * quantity;
      if (total > MAX_ORDER_TOTAL) throw new HttpError(400, "Tổng tiền đơn hàng vượt giới hạn");
      lines.push({ productId, quantity, unitPrice: product.price });
    }

    const [result] = await connection.execute(
      "INSERT INTO orders (customer_name, phone, address, total) VALUES (?, ?, ?, ?)",
      [customerName, phone, address, total],
    );
    for (const { productId, quantity, unitPrice } of lines) {
      await connection.execute(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
        [result.insertId, productId, quantity, unitPrice],
      );
      await connection.execute("UPDATE products SET stock = stock - ? WHERE id = ?", [quantity, productId]);
    }

    const order = await findById(result.insertId, connection);
    await connection.commit();
    return order;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

export async function findById(id, executor = pool) {
  const [[order]] = await executor.execute(
    `${SELECT_ORDER} WHERE id = ?`,
    [id],
  );
  if (!order) return undefined;

  const [items] = await executor.execute(
    `SELECT oi.product_id AS productId, p.name, oi.quantity, oi.unit_price AS unitPrice
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ? ORDER BY oi.id`,
    [id],
  );
  return { ...order, items };
}
