import { Router } from "express";
import { Product } from "../models/Product";
import { CreateProductBody, UpdateProductBody, GetProductsQueryParams } from "@workspace/api-zod";

const router = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

function toProductJson(p: any) {
  return {
    id: String(p._id),
    name: p.name,
    productType: p.productType,
    quantityStock: p.quantityStock,
    mrp: p.mrp,
    sellingPrice: p.sellingPrice,
    brandName: p.brandName,
    images: p.images ?? [],
    isPublished: p.isPublished,
    exchangeEligible: p.exchangeEligible,
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt,
  };
}

router.get("/products/stats", requireAuth, async (req, res) => {
  const total = await Product.countDocuments();
  const published = await Product.countDocuments({ isPublished: true });
  const unpublished = await Product.countDocuments({ isPublished: false });
  return res.json({ total, published, unpublished });
});

router.get("/products", requireAuth, async (req, res) => {
  const parsed = GetProductsQueryParams.safeParse(req.query);
  const status = parsed.success ? parsed.data.status : "all";

  const query: Record<string, unknown> = {};
  if (status === "published") query.isPublished = true;
  else if (status === "unpublished") query.isPublished = false;

  const products = await Product.find(query).sort({ createdAt: -1 });
  return res.json(products.map(toProductJson));
});

router.post("/products", requireAuth, async (req, res) => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error });
  }

  const data = parsed.data;
  const product = await Product.create({
    name: data.name,
    productType: data.productType,
    quantityStock: data.quantityStock,
    mrp: data.mrp,
    sellingPrice: data.sellingPrice,
    brandName: data.brandName,
    images: data.images ?? [],
    isPublished: false,
    exchangeEligible: data.exchangeEligible ?? false,
  });

  return res.status(201).json(toProductJson(product));
});

router.get("/products/:id", requireAuth, async (req, res) => {
  const product = await Product.findById(req.params.id).catch(() => null);
  if (!product) return res.status(404).json({ error: "Not found" });
  return res.json(toProductJson(product));
});

router.put("/products/:id", requireAuth, async (req, res) => {
  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error });
  }

  const data = parsed.data;
  const updateData: Record<string, unknown> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.productType !== undefined) updateData.productType = data.productType;
  if (data.quantityStock !== undefined) updateData.quantityStock = data.quantityStock;
  if (data.mrp !== undefined) updateData.mrp = data.mrp;
  if (data.sellingPrice !== undefined) updateData.sellingPrice = data.sellingPrice;
  if (data.brandName !== undefined) updateData.brandName = data.brandName;
  if (data.images !== undefined) updateData.images = data.images;
  if (data.exchangeEligible !== undefined) updateData.exchangeEligible = data.exchangeEligible;

  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: updateData },
    { new: true },
  ).catch(() => null);

  if (!updated) return res.status(404).json({ error: "Not found" });
  return res.json(toProductJson(updated));
});

router.delete("/products/:id", requireAuth, async (req, res) => {
  const deleted = await Product.findByIdAndDelete(req.params.id).catch(() => null);
  if (!deleted) return res.status(404).json({ error: "Not found" });
  return res.json({ message: "Product deleted" });
});

router.patch("/products/:id/publish", requireAuth, async (req, res) => {
  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: { isPublished: true } },
    { new: true },
  ).catch(() => null);

  if (!updated) return res.status(404).json({ error: "Not found" });
  return res.json(toProductJson(updated));
});

router.patch("/products/:id/unpublish", requireAuth, async (req, res) => {
  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: { isPublished: false } },
    { new: true },
  ).catch(() => null);

  if (!updated) return res.status(404).json({ error: "Not found" });
  return res.json(toProductJson(updated));
});

export default router;
