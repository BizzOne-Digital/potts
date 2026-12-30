import mongoose, { Schema, model, type InferSchemaType, type Model } from "mongoose";
import { REVIEW_STATUSES } from "@/lib/constants";

const schema = new Schema(
  {
    submissionId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    /** Shown only in the admin, so the owner can match a review to a customer. */
    email: { type: String, required: true },
    location: { type: String, default: "" },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true },
    status: { type: String, enum: REVIEW_STATUSES, required: true, default: "pending" },
  },
  { timestamps: true },
);
schema.index({ status: 1, createdAt: -1 });

export type ReviewDoc = InferSchemaType<typeof schema>;
export const Review = (mongoose.models.Review as Model<ReviewDoc>) ?? model<ReviewDoc>("Review", schema);
