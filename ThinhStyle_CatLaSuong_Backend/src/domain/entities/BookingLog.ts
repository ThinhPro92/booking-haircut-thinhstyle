import { BookingLogProps } from "./types";

export function createBookingLog(
  props: Omit<BookingLogProps, "id" | "createdAt">,
): BookingLogProps {
  return {
    createdAt: new Date(),
    ...props,
  };
}

export function toBookingLogResponse(log: BookingLogProps) {
  return {
    id: log.id,
    bookingId: log.bookingId,
    action: log.action,
    note: log.note,
    createdBy: log.createdBy,
    createdAt: log.createdAt,
  };
}
