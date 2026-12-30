import mongoose, { Schema, model, type InferSchemaType, type Model } from "mongoose";

const schema = new Schema(
  {
    url: { type: String, required: true },
    alt: { type: String, required: true, maxlength: 200 },
    caption: { type: String, default: "", maxlength: 300 },
    order: { type: Number, required: true, default: 0 },
    published: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);
schema.index({ published: 1, order: 1 });

export type GalleryImageDoc = InferSchemaType<typeof schema>;
export const GalleryImage =
  (mongoose.models.GalleryImage as Model<GalleryImageDoc>) ?? model<GalleryImageDoc>("GalleryImage", schema);
