import mongoose, { Schema, model, type InferSchemaType, type Model } from "mongoose";
import { EMAIL_STATUSES } from "@/lib/constants";

const schema = new Schema(
  {
    submissionId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, required: true, default: false },
    archived: { type: Boolean, required: true, default: false },
    emailStatus: { type: String, enum: EMAIL_STATUSES, required: true, default: "pending" },
  },
  { timestamps: true },
);
schema.index({ archived: 1, read: 1, createdAt: -1 });
schema.index({ archived: 1, createdAt: -1 });

export type ContactMessageDoc = InferSchemaType<typeof schema>;
export const ContactMessage =
  (mongoose.models.ContactMessage as Model<ContactMessageDoc>) ?? model<ContactMessageDoc>("ContactMessage", schema);
