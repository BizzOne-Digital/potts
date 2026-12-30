import mongoose, { Schema, model, type InferSchemaType, type Model } from "mongoose";
import { AVAILABILITY } from "@/lib/constants";

const schema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, maxlength: 3000 },
    priceCents: { type: Number, required: true, min: 0 },
    images: { type: [String], default: [] },
    compatibility: { type: [String], default: [] },
    availability: { type: String, enum: AVAILABILITY, required: true, default: "made_to_order" },
    /** null means stock is not tracked. */
    stockQuantity: { type: Number, min: 0, default: null },
    /** Service whose public price and availability come from this product. */
    serviceSlug: { type: String, default: "", index: true },
    published: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);
schema.index({ published: 1, createdAt: -1 });

export type ProductDoc = InferSchemaType<typeof schema>;
export const Product = (mongoose.models.Product as Model<ProductDoc>) ?? model<ProductDoc>("Product", schema);
