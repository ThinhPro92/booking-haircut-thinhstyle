import cron from "node-cron";
import { BookingRepository } from "../infrastructure/repositories/BookingRepository";
import { io } from "../server";

const bookingRepo = new BookingRepository();

export function startNoShowChecker() {
  // log để xác nhận job đã được đăng ký khi start server
  console.log("[Cron] No-show checker đã được kích hoạt (mỗi 10 phút)");

  cron.schedule("*/10 * * * *", async () => {
    try {
      const updatedBookings = await bookingRepo.autoUpdateNoShow();

      if (updatedBookings.length > 0) {
        console.log(
          `[Cron] Phát hiện ${updatedBookings.length} lịch no-show. Đang gửi thông báo...`,
        );

        updatedBookings.forEach((booking) => {
          io.to(`user:${booking.customerId}`).emit("booking:updated", {
            bookingId: booking.id,
            status: "no_show",
            message: "Bạn đã bị đánh dấu no-show. Vui lòng liên hệ tiệm.",
          });

          io.to(`staff:${booking.staffId}`).emit("booking:updated", {
            bookingId: booking.id,
            status: "no_show",
            message: "Khách không đến, lịch đã tự động hủy (No-show).",
          });
        });

        io.emit("admin:data_changed", {
          type: "no_show_batch_update",
          count: updatedBookings.length,
        });
      }
    } catch (err) {
      console.error("[Cron Error]:", err);
    }
  });
}
