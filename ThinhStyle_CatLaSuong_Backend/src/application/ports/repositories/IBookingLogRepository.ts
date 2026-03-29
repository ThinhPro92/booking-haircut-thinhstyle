import { BookingLogProps } from "../../../domain/entities/types";

export interface IBookingLogRepository {
  create(log: BookingLogProps): Promise<BookingLogProps>;
  findByBookingId(bookingId: string): Promise<BookingLogProps[]>;
}
