import mongoose, { Schema, model, type Model } from "mongoose";

export interface PageContentDoc {
  key: string;
  /** Flat field map. Allowed fields are defined in lib/content/definitions.ts. */
  data: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<PageContentDoc>(
  {
    key: { type: String, required: true, unique: true },
    data: { type: Schema.Types.Mixed, required: true, default: {} },
  },
  { timestamps: true, minimize: false },
);

export const PageContent = (mongoose.models.PageContent as Model<PageContentDoc>) ?? model<PageContentDoc>("PageContent", schema);
