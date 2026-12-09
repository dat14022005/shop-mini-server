import { products, generateId } from "../data/products.js";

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
  if (
    typeof name !== "string" || !name.trim() ||
    !Number.isFinite(price) || price < 0 ||
    typeof category !== "string" || !category.trim()
  ) {
    return res.status(400).json({ message: "Thiếu name, category hoặc price không hợp lệ" });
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

  products[index] = { ...products[index], ...req.body, id: products[index].id };
  return res.json(products[index]);
}

export function remove(req, res) {
  const index = products.findIndex((item) => item.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  products.splice(index, 1);
  return res.status(204).end();
}
