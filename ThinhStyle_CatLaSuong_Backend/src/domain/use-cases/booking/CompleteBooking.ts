import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { IBookingServiceRepository } from "../../../application/ports/repositories/IBookingServiceRepository";
import { IServiceRepository } from "../../../application/ports/repositories/IServiceRepository";
import { BookingProps } from "../../../domain/entities/types";
import { ApiError } from "../../../shared/utils/ApiError";
import { IBookingLogRepository } from "../../../application/ports/repositories/IBookingLogRepository";
import { createBookingLog } from "../../entities/BookingLog";

interface CompleteBookingDependencies {
  bookingRepo: IBookingRepository;
  bookingServiceRepo: IBookingServiceRepository;
  serviceRepo: IServiceRepository;
  bookingLogRepo: IBookingLogRepository;
}

export class CompleteBookingUseCase {
  constructor(private deps: CompleteBookingDependencies) {}

  async execute(
    bookingId: string,
    actorId: string,
    actorRole: string,
  ): Promise<BookingProps> {
    const booking = await this.deps.bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Lịch hẹn không tồn tại");

    if (booking.status !== "in_progress") {
      throw new ApiError(
        400,
        "Chỉ có thể hoàn thành lịch đang trong trạng thái thực hiện",
      );
    }
    const now = new Date();
    const startTime = new Date(booking.startTime);

    if (
      actorRole !== "admin" &&
      (actorRole !== "staff" || booking.staffId !== actorId)
    ) {
      throw new ApiError(403, "Bạn không có quyền hoàn thành lịch này");
    }

    const bookingServices =
      await this.deps.bookingServiceRepo.findByBookingId(bookingId);

    const servicePromises = bookingServices.map((bs) =>
      this.deps.serviceRepo.findById(bs.serviceId),
    );
    const services = await Promise.all(servicePromises);

    const revenue = services.reduce((total, s) => total + (s?.price || 0), 0);

    const updated: BookingProps = {
      ...booking,
      status: "completed",
      revenue: revenue,
      updatedAt: new Date(),
    };

    const result = await this.deps.bookingRepo.update(updated);

    // Ghi log hệ thống
    await this.deps.bookingLogRepo.create(
      createBookingLog({
        bookingId: result.id!,
        action: "complete",
        note: `Hoàn thành lịch hẹn. Doanh thu: ${(result.revenue ?? 0).toLocaleString()}đ`,
        createdBy: actorId,
      }),
    );

    return result;
  }
}
