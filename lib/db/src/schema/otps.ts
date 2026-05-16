import { pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const otpsTable = pgTable("otps", {
  id: serial("id").primaryKey(),
  identifier: text("identifier").notNull(),
  otp: text("otp").notNull(),
  used: boolean("used").default(false).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Otp = typeof otpsTable.$inferSelect;
