import { BookingServiceProps } from "../../../domain/entities/types";

export interface IBookingServiceRepository {
  createMany(bookingId: string, serviceIds: string[]): Promise<void>;
  findByBookingId(bookingId: string): Promise<BookingServiceProps[]>;
}
