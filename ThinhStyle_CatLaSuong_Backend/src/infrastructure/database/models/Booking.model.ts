import { Schema, model, Document, Types } from "mongoose";

export interface IBookingDocument extends Document {
  booking_code: string;
  staff_id: Types.ObjectId;
  customer_id: Types.ObjectId;
  start_time: Date;
  barber_end_time: Date;
  total_end_time: Date;
  status: string;
  cancelled_reason: string | null;
  check_in_at: Date | null;
  violation_applied: number;
  note: string | null;
  revenue: number;
  created_at: Date;
  updated_at: Date;
}

const bookingSchema = new Schema<IBookingDocument>(
  {
    booking_code: { type: String, required: true, unique: true },
    staff_id: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    customer_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    start_time: { type: Date, required: true },
    barber_end_time: { type: Date, required: true },
    total_end_time: { type: Date, required: true },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
        "no_show",
      ],
      default: "pending",
    },
    cancelled_reason: String,
    check_in_at: Date,
    violation_applied: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 },
    note: String,
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

bookingSchema.index({ created_at: -1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ staff_id: 1, start_time: 1, barber_end_time: 1 });
bookingSchema.index({ customer_id: 1, created_at: -1 });

export const BookingModel = model<IBookingDocument>("Booking", bookingSchema);
