import mongoose, { Schema, model, type Model } from "mongoose";

export interface RateLimitDoc {
  _id: string;
  count: number;
  expiresAt: Date;
}

const schema = new Schema<RateLimitDoc>({
  _id: { type: String, required: true },
  count: { type: Number, required: true, default: 0 },
  expiresAt: { type: Date, required: true },
});
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimit = (mongoose.models.RateLimit as Model<RateLimitDoc>) ?? model<RateLimitDoc>("RateLimit", schema);
