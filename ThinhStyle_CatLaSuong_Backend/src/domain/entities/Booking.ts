import { BookingProps } from "./types";
import dayjs from "../../shared/configs/dayjs";

export function createBooking(
  props: Omit<BookingProps, "id" | "createdAt" | "updatedAt">,
): BookingProps {
  const now = new Date();
  return {
    ...props,
    violationApplied: props.violationApplied ?? 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function toBookingResponse(booking: BookingProps) {
  return {
    id: booking.id,
    bookingCode: booking.bookingCode,
    staffId: booking.staffId,
    customerId: booking.customerId,
    startTime: dayjs(booking.startTime).format("YYYY-MM-DD HH:mm:ss"),
    barberEndTime: dayjs(booking.barberEndTime).format("YYYY-MM-DD HH:mm:ss"),
    totalEndTime: dayjs(booking.totalEndTime).format("YYYY-MM-DD HH:mm:ss"),
    isReviewed: !!booking.isReviewed,
    status: booking.status,
    note: booking.note,
    checkInAt: booking.checkInAt,
    customer: booking.customer,
    services: booking.services,
  };
}
