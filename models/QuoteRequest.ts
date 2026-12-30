import mongoose, { Schema, model, type InferSchemaType, type Model } from "mongoose";
import { EMAIL_STATUSES, QUOTE_STATUSES, REQUEST_TYPES } from "@/lib/constants";

const schema = new Schema(
  {
    reference: { type: String, required: true, unique: true },
    /** Client-generated id that makes retried submissions idempotent. */
    submissionId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    serviceSlug: { type: String, required: true },
    serviceName: { type: String, required: true },
    requestType: { type: String, enum: REQUEST_TYPES, required: true },
    deviceBrand: { type: String, default: "" },
    deviceModel: { type: String, default: "" },
    state: { type: String, required: true },
    city: { type: String, required: true },
    counties: { type: String, required: true },
    agencies: { type: String, default: "" },
    requirements: { type: String, default: "" },
    notes: { type: String, default: "" },
    sdCard: {
      type: new Schema(
        {
          scannerModel: { type: String, required: true },
          quantity: { type: Number, required: true, min: 1 },
          addressLine1: { type: String, required: true },
          addressLine2: { type: String, default: "" },
          city: { type: String, required: true },
          state: { type: String, required: true },
          zip: { type: String, required: true },
        },
        { _id: false },
      ),
      default: null,
    },
    status: { type: String, enum: QUOTE_STATUSES, required: true, default: "new" },
    quotedPriceCents: { type: Number, min: 0, default: null },
    adminNotes: { type: String, default: "" },
    archived: { type: Boolean, required: true, default: false },
    emailStatus: { type: String, enum: EMAIL_STATUSES, required: true, default: "pending" },
  },
  { timestamps: true },
);
schema.index({ archived: 1, status: 1, createdAt: -1 });
schema.index({ archived: 1, createdAt: -1 });

export type QuoteRequestDoc = InferSchemaType<typeof schema>;
export const QuoteRequest =
  (mongoose.models.QuoteRequest as Model<QuoteRequestDoc>) ?? model<QuoteRequestDoc>("QuoteRequest", schema);
