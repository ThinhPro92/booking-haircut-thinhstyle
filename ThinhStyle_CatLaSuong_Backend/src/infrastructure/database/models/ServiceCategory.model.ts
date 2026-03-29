import { Schema, model, Document } from "mongoose";

export interface IServiceCategoryDocument extends Document {
  name: string;
  is_active: boolean;
  order_index: number;
  created_at: Date;
  updated_at: Date;
}

const serviceCategorySchema = new Schema<IServiceCategoryDocument>(
  {
    name: { type: String, required: true, trim: true },
    is_active: { type: Boolean, default: true },
    order_index: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

export const ServiceCategoryModel = model<IServiceCategoryDocument>(
  "ServiceCategory",
  serviceCategorySchema,
);
