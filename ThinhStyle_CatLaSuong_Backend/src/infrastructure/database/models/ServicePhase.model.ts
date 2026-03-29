import { Schema, model, Document, Types } from "mongoose";

export interface IServicePhaseDocument extends Document {
  service_id: Types.ObjectId;
  name: string;
  duration: number;
  require_barber: boolean;
  require_staff: boolean;
  order_index: number;
  created_at: Date;
  updated_at: Date;
}

const servicePhaseSchema = new Schema<IServicePhaseDocument>(
  {
    service_id: { type: Schema.Types.ObjectId, ref: "Service", required: true },
    name: { type: String, required: true, trim: true },
    duration: { type: Number, required: true, min: 1 },
    require_barber: { type: Boolean, default: true },
    require_staff: { type: Boolean, default: false },
    order_index: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

servicePhaseSchema.index({ service_id: 1, order_index: 1 });

export const ServicePhaseModel = model<IServicePhaseDocument>(
  "ServicePhase",
  servicePhaseSchema,
);
