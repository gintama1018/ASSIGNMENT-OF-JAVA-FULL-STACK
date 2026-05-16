import mongoose, { Document, Schema } from "mongoose";

export interface IProduct extends Document {
  name: string;
  productType: string;
  quantityStock: number;
  mrp: number;
  sellingPrice: number;
  brandName: string;
  images: string[];
  isPublished: boolean;
  exchangeEligible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    productType: {
      type: String,
      required: true,
      enum: ["Foods", "Electronics", "Clothes", "Beauty Products", "Others"],
    },
    quantityStock: { type: Number, required: true, min: 0, default: 0 },
    mrp: { type: Number, required: true, min: 0, default: 0 },
    sellingPrice: { type: Number, required: true, min: 0, default: 0 },
    brandName: { type: String, required: true, trim: true },
    images: { type: [String], default: [] },
    isPublished: { type: Boolean, default: false },
    exchangeEligible: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Product = mongoose.model<IProduct>("Product", ProductSchema);
