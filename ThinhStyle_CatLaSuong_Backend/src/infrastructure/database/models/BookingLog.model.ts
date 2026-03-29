import { Schema, model, Document, Types } from "mongoose";

export interface IBookingLogDocument extends Document {
  booking_id: Types.ObjectId;
  action: string;
  note: string | null;
  created_by: Types.ObjectId;
  created_at: Date;
}

const bookingLogSchema = new Schema<IBookingLogDocument>(
  {
    booking_id: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    action: { type: String, required: true },
    note: String,
    created_by: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } },
);

bookingLogSchema.index({ booking_id: 1, created_at: -1 });

export const BookingLogModel = model<IBookingLogDocument>(
  "BookingLog",
  bookingLogSchema,
);
