import { Router } from "express";
import { db, productsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateProductBody, UpdateProductBody, GetProductsQueryParams } from "@workspace/api-zod";

const router = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

router.get("/products/stats", requireAuth, async (req, res) => {
  const all = await db.select().from(productsTable);
  const published = all.filter((p) => p.isPublished).length;
  const unpublished = all.filter((p) => !p.isPublished).length;
  return res.json({ total: all.length, published, unpublished });
});

router.get("/products", requireAuth, async (req, res) => {
  const parsed = GetProductsQueryParams.safeParse(req.query);
  const status = parsed.success ? parsed.data.status : "all";

  let products = await db
    .select()
    .from(productsTable)
    .orderBy(desc(productsTable.createdAt));

  if (status === "published") {
    products = products.filter((p) => p.isPublished);
  } else if (status === "unpublished") {
    products = products.filter((p) => !p.isPublished);
  }

  return res.json(
    products.map((p) => ({
      id: p.id,
      name: p.name,
      productType: p.productType,
      quantityStock: p.quantityStock,
      mrp: p.mrp,
      sellingPrice: p.sellingPrice,
      brandName: p.brandName,
      images: p.images ?? [],
      isPublished: p.isPublished,
      exchangeEligible: p.exchangeEligible,
      createdAt: p.createdAt.toISOString(),
    })),
  );
});

router.post("/products", requireAuth, async (req, res) => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed", details: parsed.error });
  }

  const data = parsed.data;
  const inserted = await db
    .insert(productsTable)
    .values({
      name: data.name,
      productType: data.productType,
      quantityStock: data.quantityStock,
      mrp: data.mrp,
      sellingPrice: data.sellingPrice,
      brandName: data.brandName,
      images: data.images ?? [],
      isPublished: false,
      exchangeEligible: data.exchangeEligible ?? false,
    })
    .returning();

  const p = inserted[0];
  return res.status(201).json({
    id: p.id,
    name: p.name,
    productType: p.productType,
    quantityStock: p.quantityStock,
    mrp: p.mrp,
    sellingPrice: p.sellingPrice,
    brandName: p.brandName,
    images: p.images ?? [],
    isPublished: p.isPublished,
    exchangeEligible: p.exchangeEligible,
    createdAt: p.createdAt.toISOString(),
  });
});

router.get("/products/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  const products = await db.select().from(productsTable).where(eq(productsTable.id, id)).limit(1);
  if (products.length === 0) return res.status(404).json({ error: "Not found" });

  const p = products[0];
  return res.json({
    id: p.id,
    name: p.name,
    productType: p.productType,
    quantityStock: p.quantityStock,
    mrp: p.mrp,
    sellingPrice: p.sellingPrice,
    brandName: p.brandName,
    images: p.images ?? [],
    isPublished: p.isPublished,
    exchangeEligible: p.exchangeEligible,
    createdAt: p.createdAt.toISOString(),
  });
});

router.put("/products/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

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

  const updated = await db
    .update(productsTable)
    .set(updateData)
    .where(eq(productsTable.id, id))
    .returning();

  if (updated.length === 0) return res.status(404).json({ error: "Not found" });

  const p = updated[0];
  return res.json({
    id: p.id,
    name: p.name,
    productType: p.productType,
    quantityStock: p.quantityStock,
    mrp: p.mrp,
    sellingPrice: p.sellingPrice,
    brandName: p.brandName,
    images: p.images ?? [],
    isPublished: p.isPublished,
    exchangeEligible: p.exchangeEligible,
    createdAt: p.createdAt.toISOString(),
  });
});

router.delete("/products/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  const deleted = await db
    .delete(productsTable)
    .where(eq(productsTable.id, id))
    .returning();

  if (deleted.length === 0) return res.status(404).json({ error: "Not found" });

  return res.json({ message: "Product deleted" });
});

router.patch("/products/:id/publish", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  const updated = await db
    .update(productsTable)
    .set({ isPublished: true })
    .where(eq(productsTable.id, id))
    .returning();

  if (updated.length === 0) return res.status(404).json({ error: "Not found" });

  const p = updated[0];
  return res.json({
    id: p.id,
    name: p.name,
    productType: p.productType,
    quantityStock: p.quantityStock,
    mrp: p.mrp,
    sellingPrice: p.sellingPrice,
    brandName: p.brandName,
    images: p.images ?? [],
    isPublished: p.isPublished,
    exchangeEligible: p.exchangeEligible,
    createdAt: p.createdAt.toISOString(),
  });
});

router.patch("/products/:id/unpublish", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

  const updated = await db
    .update(productsTable)
    .set({ isPublished: false })
    .where(eq(productsTable.id, id))
    .returning();

  if (updated.length === 0) return res.status(404).json({ error: "Not found" });

  const p = updated[0];
  return res.json({
    id: p.id,
    name: p.name,
    productType: p.productType,
    quantityStock: p.quantityStock,
    mrp: p.mrp,
    sellingPrice: p.sellingPrice,
    brandName: p.brandName,
    images: p.images ?? [],
    isPublished: p.isPublished,
    exchangeEligible: p.exchangeEligible,
    createdAt: p.createdAt.toISOString(),
  });
});

export default router;
