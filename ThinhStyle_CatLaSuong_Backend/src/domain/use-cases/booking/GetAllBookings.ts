import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { BookingStatus } from "../../entities/types";

export class GetAllBookingsUseCase {
  constructor(private bookingRepo: IBookingRepository) {}

  async execute(filters: {
    status?: BookingStatus[];
    date?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    limit?: number;
    skip?: number;
    search?: string;
  }) {
    const queryDate = filters.date ? new Date(filters.date) : undefined;

    return await this.bookingRepo.findAll({
      ...filters,
      date: queryDate,
    });
  }
}
