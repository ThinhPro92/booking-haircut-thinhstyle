import { Schema, model } from "mongoose";

const bookingPhaseSchema = new Schema({
  booking_id: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
  service_phase_id: {
    type: Schema.Types.ObjectId,
    ref: "ServicePhase",
    required: true,
  },
  start_time: { type: Date, required: true },
  end_time: { type: Date, required: true },
  assigned_staff: { type: Schema.Types.ObjectId, ref: "Staff" },
});

bookingPhaseSchema.index({ booking_id: 1 });

export const BookingPhaseModel = model("BookingPhase", bookingPhaseSchema);
