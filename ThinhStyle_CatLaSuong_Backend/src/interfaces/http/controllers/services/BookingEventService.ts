import { io } from "../../../../server";
import { BookingProps } from "../../../../domain/entities/types";
import { BookingPresenter } from "../presenters/BookingPresenter";

export class BookingEventService {
  static emitBookingConfirmed(booking: BookingProps) {
    io.to(`user:${booking.customerId}`).emit("booking:updated", {
      bookingId: booking.id,
      status: "confirmed",
      message: "Lịch hẹn của bạn đã được xác nhận!",
      booking: BookingPresenter.formatBookingResponse(booking),
    });

    io.to(`staff:${booking.staffId}`).emit("booking:updated", {
      bookingId: booking.id,
      status: "confirmed",
      message: "Bạn đã xác nhận lịch hẹn",
    });
  }

  static emitBookingCancelled(booking: BookingProps, reason: string) {
    io.to(`user:${booking.customerId}`).emit("booking:updated", {
      bookingId: booking.id,
      status: "cancelled",
      message: `Lịch hẹn đã bị hủy. Lý do: ${reason}`,
      booking: BookingPresenter.formatBookingResponse(booking),
    });

    io.to(`staff:${booking.staffId}`).emit("booking:updated", {
      bookingId: booking.id,
      status: "cancelled",
      message: "Lịch hẹn đã bị hủy",
    });
  }

  static emitBookingCompleted(booking: BookingProps) {
    io.to(`user:${booking.customerId}`).emit("booking:updated", {
      bookingId: booking.id,
      status: "completed",
      message: "Lịch hẹn của bạn đã hoàn thành!",
      booking: BookingPresenter.formatBookingResponse(booking),
    });

    io.to(`user:${booking.customerId}`).emit("booking:completed_feedback", {
      bookingId: booking.id,
      message:
        "Cảm ơn bạn đã sử dụng dịch vụ! Hãy để lại đánh giá cho Barber nhé.",
    });

    io.to(`staff:${booking.staffId}`).emit("booking:updated", {
      bookingId: booking.id,
      status: "completed",
      message: "Lịch hẹn đã hoàn thành",
    });
  }

  static emitCheckInByQR(booking: BookingProps) {
    io.to(`user:${booking.customerId}`).emit("booking:updated", {
      bookingId: booking.id,
      status: "in_progress",
      message: "Barber đã quét mã QR thành công. Bắt đầu thực hiện dịch vụ!",
      booking: BookingPresenter.formatBookingResponse(booking),
    });

    io.to(`staff:${booking.staffId}`).emit("booking:updated", {
      bookingId: booking.id,
      status: "in_progress",
      message: "Check-in thành công qua QR",
    });
  }
}
