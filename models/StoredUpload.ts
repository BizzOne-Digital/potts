import mongoose, { Schema, model, type Model } from "mongoose";
import { UPLOAD_FOLDERS } from "@/lib/uploads/shared";

export interface StoredUploadDoc {
  folder: string;
  filename: string;
  mimeType: string;
  size: number;
  data: Buffer;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<StoredUploadDoc>(
  {
    folder: { type: String, enum: UPLOAD_FOLDERS, required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
);
schema.index({ folder: 1, filename: 1 }, { unique: true });

export const StoredUpload =
  (mongoose.models.StoredUpload as Model<StoredUploadDoc>) ?? model<StoredUploadDoc>("StoredUpload", schema);
