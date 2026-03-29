import { IBookingLogRepository } from "../../../application/ports/repositories/IBookingLogRepository";
import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { BookingProps } from "../../../domain/entities/types";
import { ApiError } from "../../../shared/utils/ApiError";
import { createBookingLog } from "../../entities/BookingLog";

interface ConfirmBookingDependencies {
  bookingRepo: IBookingRepository;
  bookingLogRepo: IBookingLogRepository;
}

export class ConfirmBookingUseCase {
  constructor(private deps: ConfirmBookingDependencies) {}

  async execute(
    bookingId: string,
    actorId: string,
    actorRole: string,
  ): Promise<BookingProps> {
    const booking = await this.deps.bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Lịch hẹn không tồn tại");

    if (booking.status !== "pending") {
      throw new ApiError(400, "Lịch hẹn không ở trạng thái chờ xác nhận");
    }

    if (
      actorRole !== "admin" &&
      (actorRole !== "staff" || booking.staffId !== actorId)
    ) {
      throw new ApiError(403, "Bạn không có quyền xác nhận lịch này");
    }

    const updatedBooking: BookingProps = {
      ...booking,
      status: "confirmed",
      updatedAt: new Date(),
    };
    const result = await this.deps.bookingRepo.update(updatedBooking);

    await this.deps.bookingLogRepo.create(
      createBookingLog({
        bookingId: result.id!,
        action: "confirm",
        note: `Xác nhận bởi ${actorRole}`,
        createdBy: actorId,
      }),
    );

    return result;
  }
}
