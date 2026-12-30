import mongoose, { Schema, model, type InferSchemaType, type Model } from "mongoose";

const schema = new Schema(
  {
    /** Keyed hash of the cookie token. The raw token is never stored. */
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, index: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type AdminSessionDoc = InferSchemaType<typeof schema>;
export const AdminSession =
  (mongoose.models.AdminSession as Model<AdminSessionDoc>) ?? model<AdminSessionDoc>("AdminSession", schema);
