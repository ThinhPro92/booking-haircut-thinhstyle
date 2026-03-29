import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { BookingProps } from "../../../domain/entities/types";
import { ApiError } from "../../../shared/utils/ApiError";
import { IBookingLogRepository } from "../../../application/ports/repositories/IBookingLogRepository";
import { createBookingLog } from "../../entities/BookingLog";
import qrcode from "qrcode";

interface CheckInByQRDependencies {
  bookingRepo: IBookingRepository;
  bookingLogRepo: IBookingLogRepository;
}

export class CheckInByQRUseCase {
  constructor(private deps: CheckInByQRDependencies) {}

  async generateQR(bookingId: string): Promise<string> {
    const booking = await this.deps.bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Lịch hẹn không tồn tại");

    const payload = booking.bookingCode;

    const qrDataUrl = await qrcode.toDataURL(payload, {
      width: 400,
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    });

    return qrDataUrl;
  }

  async processQRScan(
    staffId: string,
    qrPayload: string,
  ): Promise<BookingProps> {
    const booking = await this.deps.bookingRepo.findByCode(qrPayload.trim());
    if (!booking) throw new ApiError(404, "Lịch hẹn không tồn tại");
    if (!qrPayload || typeof qrPayload !== "string") {
      throw new ApiError(400, "Dữ liệu mã QR không hợp lệ");
    }
    if (booking.staffId !== staffId) {
      throw new ApiError(
        403,
        "Bạn không phải là barber được phân công cho lịch này",
      );
    }

    if (booking.status === "pending") {
      await this.deps.bookingLogRepo.create(
        createBookingLog({
          bookingId: booking.id!,
          action: "confirm",
          note: "Hệ thống tự động xác nhận khi quét mã QR check-in",
          createdBy: staffId,
        }),
      );
      booking.status = "confirmed";
    }

    if (booking.status !== "confirmed") {
      throw new ApiError(
        400,
        `Lịch hẹn đang ở trạng thái '${booking.status}', không thể check-in.`,
      );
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
        note: "Check-in thành công bằng mã QR (Tự động chuyển in_progress)",
        createdBy: staffId,
      }),
    );

    return result;
  }
}
