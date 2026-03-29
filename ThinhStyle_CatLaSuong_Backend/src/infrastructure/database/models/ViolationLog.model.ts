import { Schema, model, Document, Types } from "mongoose";

export interface IViolationLogDocument extends Document {
  customer_id: Types.ObjectId;
  booking_id?: Types.ObjectId;
  type: "no_show" | "late_cancel" | "other";
  reason: string;
  violation_count_added: number;
  created_at: Date;
}

const violationLogSchema = new Schema<IViolationLogDocument>(
  {
    customer_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    booking_id: { type: Schema.Types.ObjectId, ref: "Booking" },
    type: {
      type: String,
      enum: ["no_show", "late_cancel", "other"],
      required: true,
    },
    reason: { type: String, required: true },
    violation_count_added: { type: Number, required: true, min: 1 },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } },
);

violationLogSchema.index({ customer_id: 1, created_at: -1 });

export const ViolationLogModel = model<IViolationLogDocument>(
  "ViolationLog",
  violationLogSchema,
);
