import { products, generateId } from "../data/products.js";

const invalidProductMessage = "Thiếu name, category hoặc price không hợp lệ";

function hasValidProductFields({ name, price, category }) {
  return typeof name === "string" && name.trim().length > 0 &&
    Number.isFinite(price) && price >= 0 &&
    typeof category === "string" && category.trim().length > 0;
}

export function getCategories(req, res) {
  return res.json([...new Set(products.map((product) => product.category))]);
}

export function getAll(req, res) {
  const { keyword = "", category } = req.query;
  if (typeof keyword !== "string" || (category !== undefined && typeof category !== "string")) {
    return res.status(400).json({ message: "Bộ lọc sản phẩm không hợp lệ" });
  }

  const search = keyword.toLowerCase();
  return res.json(products.filter((product) =>
    product.name.toLowerCase().includes(search) &&
    (!category || product.category === category)
  ));
}

export function getById(req, res) {
  const product = products.find((item) => item.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  return res.json(product);
}

export function create(req, res) {
  const { name, price, category, stock = 0 } = req.body ?? {};
  if (!hasValidProductFields({ name, price, category })) {
    return res.status(400).json({ message: invalidProductMessage });
  }

  const product = { id: generateId(), name, price, category, stock };
  products.push(product);
  return res.status(201).json(product);
}

export function update(req, res) {
  const index = products.findIndex((item) => item.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ message: "Dữ liệu cập nhật phải là đối tượng JSON" });
  }

  const updated = { ...products[index], ...req.body, id: products[index].id };
  if (!hasValidProductFields(updated)) {
    return res.status(400).json({ message: invalidProductMessage });
  }

  products[index] = updated;
  return res.json(updated);
}

export function updateStock(req, res) {
  const product = products.find((item) => item.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  const body = req.body ?? {};
  if (Object.keys(body).length !== 1 || !Number.isInteger(body.stock) || body.stock < 0) {
    return res.status(400).json({ message: "Chỉ gửi stock là số nguyên không âm" });
  }

  product.stock = body.stock;
  return res.json(product);
}

export function remove(req, res) {
  const index = products.findIndex((item) => item.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  products.splice(index, 1);
  return res.status(204).end();
}
