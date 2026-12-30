import mongoose, { Schema, model, type InferSchemaType, type Model } from "mongoose";

const schema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type AdminUserDoc = InferSchemaType<typeof schema>;
export const AdminUser = (mongoose.models.AdminUser as Model<AdminUserDoc>) ?? model<AdminUserDoc>("AdminUser", schema);
