import mongoose, { Schema, model, type InferSchemaType, type Model } from "mongoose";

const schema = new Schema(
  {
    /** Singleton key. */
    key: { type: String, required: true, unique: true, default: "site" },
    businessName: { type: String },
    logo: { type: String },
    contactEmail: { type: String },
    phone: { type: String },
    serviceArea: { type: String },
    seoDescription: { type: String },
    socialImage: { type: String },
    facebookUrl: { type: String },
    instagramUrl: { type: String },
    youtubeUrl: { type: String },
    /** Hosted payment page, such as a Stripe or PayPal link. */
    paymentUrl: { type: String },
    /** Records created by the seed script, so deleted items are not re-created. */
    seededKeys: { type: [String], default: [] },
  },
  { timestamps: true },
);

export type SiteSettingsDoc = InferSchemaType<typeof schema>;
export const SiteSettings =
  (mongoose.models.SiteSettings as Model<SiteSettingsDoc>) ?? model<SiteSettingsDoc>("SiteSettings", schema);
