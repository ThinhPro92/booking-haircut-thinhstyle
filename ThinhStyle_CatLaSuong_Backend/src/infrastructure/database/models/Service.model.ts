import { Schema, model, Document, Types } from "mongoose";

export interface IServiceDocument extends Document {
  category_id: Types.ObjectId;
  name: string;
  price: number;
  image?: string;
  total_duration: number;
  barber_duration: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

const serviceSchema = new Schema<IServiceDocument>(
  {
    category_id: {
      type: Schema.Types.ObjectId,
      ref: "ServiceCategory",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    total_duration: { type: Number, required: true, min: 1 },
    barber_duration: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

serviceSchema.index({ category_id: 1 });

export const ServiceModel = model<IServiceDocument>("Service", serviceSchema);
