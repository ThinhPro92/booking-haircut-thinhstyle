import rateLimit from "express-rate-limit";

export const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max: 100, // Tăng con số này lên 500 hoặc 1000
  message:
    "Bạn đã đặt quá nhiều lịch trong thời gian ngắn. Vui lòng thử lại sau 1 giờ.",
  standardHeaders: true,
  legacyHeaders: false,
});
