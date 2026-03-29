import dayjs from "dayjs";
import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { ApiError } from "../../../shared/utils/ApiError";

export class UpdateBookingUseCase {
  constructor(private bookingRepo: IBookingRepository) {}

  async execute(
    id: string,
    data: {
      staffId?: string;
      startTime?: string;
      status?: string;
      reason?: string;
    },
  ) {
    const booking = await this.bookingRepo.findById(id);
    if (!booking) throw new ApiError(404, "Không tìm thấy lịch hẹn");

    if (data.status) booking.status = data.status as any;
    if (data.reason) (booking as any).reason = data.reason;

    let needOverlapCheck = false;

    if (data.staffId && data.staffId !== booking.staffId) {
      booking.staffId = data.staffId;
      needOverlapCheck = true;
    }

    if (data.startTime) {
      const newStart = new Date(data.startTime);

      if (newStart.getTime() !== booking.startTime.getTime()) {
        const barberDurationMs =
          booking.barberEndTime.getTime() - booking.startTime.getTime();
        const totalDurationMs =
          booking.totalEndTime.getTime() - booking.startTime.getTime();

        booking.startTime = newStart;
        booking.barberEndTime = new Date(newStart.getTime() + barberDurationMs);
        booking.totalEndTime = new Date(newStart.getTime() + totalDurationMs);

        needOverlapCheck = true;
      }
    }

    if (needOverlapCheck) {
      const hasOverlap = await this.bookingRepo.hasOverlap(
        booking.staffId,
        booking.startTime,
        booking.barberEndTime,
        id,
      );

      if (hasOverlap) {
        throw new ApiError(
          409,
          "Thợ này đã có lịch khác vào khung giờ bạn chọn",
        );
      }
    }

    booking.updatedAt = new Date();
    return await this.bookingRepo.update(booking);
  }
}
