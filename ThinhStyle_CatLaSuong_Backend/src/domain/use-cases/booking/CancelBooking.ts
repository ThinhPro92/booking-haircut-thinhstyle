import { IBookingLogRepository } from "../../../application/ports/repositories/IBookingLogRepository";
import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { BookingProps } from "../../../domain/entities/types";
import { ApiError } from "../../../shared/utils/ApiError";
import { createBookingLog } from "../../entities/BookingLog";
import dayjs from "../../../shared/configs/dayjs";

interface CancelBookingDependencies {
  bookingRepo: IBookingRepository;
  bookingLogRepo: IBookingLogRepository;
}

export class CancelBookingUseCase {
  constructor(private deps: CancelBookingDependencies) {}

  async execute(
    bookingId: string,
    actorId: string,
    actorRole: string,
    reason: string,
  ): Promise<BookingProps> {
    const booking = await this.deps.bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Lịch hẹn không tồn tại");

    if (booking.status === "cancelled") {
      return booking;
    }
    if (["completed", "no_show"].includes(booking.status)) {
      throw new ApiError(400, "Trạng thái lịch hẹn không cho phép hủy");
    }

    let violationIncrease = 0;
    const now = dayjs().tz("Asia/Ho_Chi_Minh");
    const startTime = dayjs(booking.startTime).tz("Asia/Ho_Chi_Minh");

    if (actorRole === "customer") {
      if (booking.customerId !== actorId)
        throw new ApiError(403, "Không có quyền");

      violationIncrease = 1;
    }

    const updated: BookingProps = {
      ...booking,
      status: "cancelled",
      note: `${booking.note || ""} | Lý do hủy: ${reason}`,
      violationApplied: (booking.violationApplied || 0) + violationIncrease,
      updatedAt: new Date(),
    };

    const result = await this.deps.bookingRepo.update(updated);
    if (violationIncrease > 0 && actorRole === "customer") {
      await this.deps.bookingRepo.incrementCustomerViolation(actorId);
    }
    await this.deps.bookingLogRepo.create(
      createBookingLog({
        bookingId: result.id!,
        action: "cancel",
        note: `Hủy bởi ${actorRole}. Vi phạm: ${violationIncrease}. Lý do: ${reason}`,
        createdBy: actorId,
      }),
    );

    return result;
  }
}
