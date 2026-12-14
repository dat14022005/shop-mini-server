import { z } from "zod";

export const MAX_UNSIGNED_INT = 4_294_967_295;

const integerInput = (schema) => z.preprocess(
  (value) => typeof value === "string" && value.trim() ? Number(value) : value,
  schema,
);

export const idSchema = integerInput(
  z.number({ error: "ID phải là số nguyên dương" }).int().positive().max(2_147_483_647),
);

const stockSchema = z.number().int().min(0, "Tồn kho không được âm").max(MAX_UNSIGNED_INT);

export const productSchema = z.object({
  name: z.string().trim().min(2, "Tên sản phẩm tối thiểu 2 ký tự").max(200),
  price: integerInput(z.number().int().min(0, "Giá không được âm").max(MAX_UNSIGNED_INT)),
  stock: integerInput(stockSchema).default(0),
  categoryId: integerInput(
    z.number({ error: "Chưa chọn danh mục" }).int().positive("Chưa chọn danh mục").max(2_147_483_647),
  ),
  image: z.string().trim().max(500).default(""),
  description: z.string().trim().max(2000).default(""),
});

export const productQuerySchema = z.object({
  keyword: z.string().trim().optional(),
  categoryId: idSchema.optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).default("newest"),
  page: integerInput(z.number().int().min(1).max(MAX_UNSIGNED_INT)).default(1),
  limit: integerInput(z.number().int().min(1).max(50)).default(12),
});

export const idParamSchema = z.object({ id: idSchema });
export const stockBodySchema = z.strictObject({ stock: stockSchema });
