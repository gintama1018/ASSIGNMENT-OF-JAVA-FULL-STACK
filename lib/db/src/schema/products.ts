import { pgTable, serial, text, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  productType: text("product_type").notNull(),
  quantityStock: integer("quantity_stock").notNull().default(0),
  mrp: real("mrp").notNull().default(0),
  sellingPrice: real("selling_price").notNull().default(0),
  brandName: text("brand_name").notNull(),
  images: text("images").array().notNull().default([]),
  isPublished: boolean("is_published").notNull().default(false),
  exchangeEligible: boolean("exchange_eligible").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true, createdAt: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
