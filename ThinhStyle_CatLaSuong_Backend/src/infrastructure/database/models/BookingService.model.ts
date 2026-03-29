import { Schema, model } from "mongoose";
const bookingServiceSchema = new Schema({
  booking_id: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
  service_id: { type: Schema.Types.ObjectId, ref: "Service", required: true },
});

bookingServiceSchema.index({ booking_id: 1 });

export const BookingServiceModel = model(
  "BookingService",
  bookingServiceSchema,
);
