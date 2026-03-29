import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { BookingProps } from "../../../domain/entities/types";
import { BookingStatus } from "../../../domain/entities/types";

interface GetMyBookingsDependencies {
  bookingRepo: IBookingRepository;
}

export class GetMyBookingsUseCase {
  constructor(private deps: GetMyBookingsDependencies) {}

  async execute(
    customerId: string,
    options: {
      status?: BookingStatus[];
      sortBy?: "startTime" | "createdAt";
      sortOrder?: "asc" | "desc";
      limit?: number;
      skip?: number;
    } = {},
  ): Promise<{ bookings: BookingProps[]; total: number }> {
    const {
      status,
      sortBy = "startTime",
      sortOrder = "desc",
      limit = 10,
      skip = 0,
    } = options;

    const bookings = await this.deps.bookingRepo.findByCustomerId(
      customerId,
      status,
      {
        sortBy,
        sortOrder,
        limit,
        skip,
      },
    );

    const total = await this.deps.bookingRepo.countByCustomerId(
      customerId,
      status,
    );

    return { bookings, total };
  }
}
