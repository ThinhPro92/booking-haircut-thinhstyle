import { BookingServiceProps } from "./types";

export function createBookingService(
  props: Omit<BookingServiceProps, "id">,
): BookingServiceProps {
  return { ...props };
}
