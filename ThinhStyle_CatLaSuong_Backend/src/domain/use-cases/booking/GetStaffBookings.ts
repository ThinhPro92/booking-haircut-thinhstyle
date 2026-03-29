import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { BookingProps, BookingStatus } from "../../../domain/entities/types";

interface GetStaffBookingsDependencies {
  bookingRepo: IBookingRepository;
}

export class GetStaffBookingsUseCase {
  constructor(private deps: GetStaffBookingsDependencies) {}

  async execute(
    staffId: string,
    options: {
      status?: BookingStatus[];
      date?: Date;
      sortBy?: "startTime" | "createdAt";
      sortOrder?: "asc" | "desc";
      limit?: number;
      skip?: number;
    } = {},
  ): Promise<{ bookings: BookingProps[]; total: number }> {
    const {
      status,
      date,
      sortBy = "startTime",
      sortOrder = "desc",
      limit = 10,
      skip = 0,
    } = options;

    const bookings = await this.deps.bookingRepo.findByStaffId(staffId, {
      status,
      date,
      sortBy,
      sortOrder,
      limit,
      skip,
    });

    const total = await this.deps.bookingRepo.countByStaffId(staffId, {
      status,
      date,
    });

    return { bookings, total };
  }
}
