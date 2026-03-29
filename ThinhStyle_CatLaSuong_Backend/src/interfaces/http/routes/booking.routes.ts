import { Router } from "express";
import { validate } from "../../../shared/middlewares/validate.middleware";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { restrictTo } from "../middlewares/role.middleware";
import { CreateBookingRequestSchema } from "../dtos/booking.dto";
import { bookingController } from "../controllers/booking.controller";
import { bookingLimiter } from "../../../shared/middlewares/rateLimit.middleware";

const router = Router();
router.get("/available-slots", bookingController.getAvailableSlots);
router.get(
  "/:id/services",
  authenticateJWT,
  bookingController.getBookingServices,
);
router.get(
  "/staff",
  authenticateJWT,
  restrictTo("staff"),
  bookingController.getStaffBookings,
);

router.get(
  "/my",
  authenticateJWT,
  restrictTo("customer"),
  bookingController.getMyBookings,
);
router.get(
  "/:id/logs",
  authenticateJWT,
  restrictTo("staff", "admin"),
  bookingController.getBookingLogs,
);
router.get(
  "/:id/qr",
  authenticateJWT,
  restrictTo("customer", "admin"),
  bookingController.generateQR,
);
router.get(
  "/:id",
  authenticateJWT,
  restrictTo("customer"),
  bookingController.getBookingById,
);
router.get(
  "/admin/all",
  authenticateJWT,
  restrictTo("admin"),
  bookingController.getAllBookings,
);
router.post(
  "/",
  authenticateJWT,
  restrictTo("customer", "admin"),
  bookingLimiter,
  validate(CreateBookingRequestSchema),
  bookingController.createBooking,
);

router.post(
  "/:id/confirm",
  authenticateJWT,
  restrictTo("staff", "admin"),
  bookingController.confirmBooking,
);
/**
 * @swagger
 * /bookings/{id}/confirm:
 *   post:
 *     summary: Xác nhận lịch hẹn (barber hoặc admin)
 *     tags: [Booking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Xác nhận thành công
 *
 * /bookings/{id}/cancel:
 *   post:
 *     summary: Hủy lịch hẹn
 *     tags: [Booking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 description: Lý do hủy
 *     responses:
 *       200:
 *         description: Hủy thành công
 */
router.post(
  "/:id/cancel",
  authenticateJWT,
  restrictTo("staff", "admin", "customer"), // customer chỉ hủy pending
  bookingController.cancelBooking,
);

router.post(
  "/:id/check-in",
  authenticateJWT,
  restrictTo("customer", "staff", "admin"),
  bookingController.checkInBooking,
);

router.post(
  "/:id/complete",
  authenticateJWT,
  restrictTo("staff", "admin"),
  bookingController.completeBooking,
);
router.post(
  "/check-in-qr",
  authenticateJWT,
  restrictTo("staff"),
  bookingController.checkInByQR,
);
router.patch(
  "/:id",
  authenticateJWT,
  restrictTo("admin"),
  bookingController.updateBooking,
);
export default router;
