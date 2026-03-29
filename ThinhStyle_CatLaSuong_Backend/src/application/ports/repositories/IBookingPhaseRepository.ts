import { BookingPhaseProps } from "../../../domain/entities/types";

export interface IBookingPhaseRepository {
  createMany(phases: Omit<BookingPhaseProps, "id">[]): Promise<void>;
}
