import { Schema, model, Document } from "mongoose";

export interface IBlogDocument extends Document {
  title: string;
  content: string;
  cover_image: string;
  is_active: boolean;
  created_by: Schema.Types.ObjectId;
  created_at: Date;
  updated_at: Date;
}

const blogSchema = new Schema<IBlogDocument>(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    cover_image: { type: String, required: true },
    is_active: { type: Boolean, default: true },
    created_by: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

export const BlogModel = model<IBlogDocument>("Blog", blogSchema);
