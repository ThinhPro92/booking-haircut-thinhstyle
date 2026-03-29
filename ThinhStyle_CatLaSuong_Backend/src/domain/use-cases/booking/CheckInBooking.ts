import { IBookingLogRepository } from "../../../application/ports/repositories/IBookingLogRepository";
import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { ApiError } from "../../../shared/utils/ApiError";
import { createBookingLog } from "../../entities/BookingLog";
import { BookingProps } from "../../entities/types";

interface CheckInBookingDependencies {
  bookingRepo: IBookingRepository;
  bookingLogRepo: IBookingLogRepository;
}

export class CheckInBookingUseCase {
  constructor(private deps: CheckInBookingDependencies) {}

  async execute(
    bookingId: string,
    actorId: string,
    actorRole: string,
  ): Promise<BookingProps> {
    const booking = await this.deps.bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Lịch hẹn không tồn tại");

    if (booking.status !== "confirmed") {
      throw new ApiError(400, "Chỉ có thể check-in lịch đã xác nhận");
    }

    const canCheckIn =
      actorRole === "admin" ||
      (actorRole === "staff" && booking.staffId === actorId) ||
      (actorRole === "customer" && booking.customerId === actorId);

    if (!canCheckIn) {
      throw new ApiError(403, "Bạn không có quyền check-in lịch này");
    }

    const updated: BookingProps = {
      ...booking,
      checkInAt: new Date(),
      status: "in_progress",
      updatedAt: new Date(),
    };

    const result = await this.deps.bookingRepo.update(updated);

    await this.deps.bookingLogRepo.create(
      createBookingLog({
        bookingId: result.id!,
        action: "check_in",
        note: `Check-in thành công bởi ${actorRole}`,
        createdBy: actorId,
      }),
    );

    return result;
  }
}
