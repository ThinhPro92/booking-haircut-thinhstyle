import { BookingPhaseProps } from "./types";

export function createBookingPhase(
  props: Omit<BookingPhaseProps, "id">,
): BookingPhaseProps {
  return { ...props };
}
