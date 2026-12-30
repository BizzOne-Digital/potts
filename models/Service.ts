import mongoose, { Schema, model, type InferSchemaType, type Model } from "mongoose";
import { PRICING_TYPES, REQUEST_TYPES } from "@/lib/constants";

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true, maxlength: 240 },
    description: { type: String, required: true, maxlength: 3000 },
    pricingType: { type: String, enum: PRICING_TYPES, required: true, default: "starting_from" },
    priceCents: { type: Number, min: 0, default: null },
    image: { type: String, default: "" },
    features: { type: [String], default: [] },
    compatibility: { type: [String], default: [] },
    includedItems: { type: [String], default: [] },
    notice: { type: String, default: "", maxlength: 1000 },
    /** Decides which fields the quote form shows for this service. */
    requestType: { type: String, enum: REQUEST_TYPES, required: true, default: "programming" },
    order: { type: Number, required: true, default: 0 },
    active: { type: Boolean, required: true, default: true },
    featured: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);
schema.index({ active: 1, order: 1 });

export type ServiceDoc = InferSchemaType<typeof schema>;
export const Service = (mongoose.models.Service as Model<ServiceDoc>) ?? model<ServiceDoc>("Service", schema);
