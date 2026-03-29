import { Router } from "express";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { restrictTo } from "../middlewares/role.middleware";
import { reviewController } from "../controllers/review.controller";

const router = Router();
router.get("/public", reviewController.getPublicReviews);
/**
 * @swagger
 * /reviews/{bookingId}:
 *   post:
 *     summary: Đánh giá lịch hẹn đã hoàn thành (customer)
 *     tags: [Review]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *             properties:
 *               rating:
 *                 type: string
 *                 enum: [bad, normal, good]
 *               comment:
 *                 type: string
 *     responses:
 *       201:
 *         description: Đánh giá thành công
 */

/**
 * @swagger
 * /reviews/my:
 *   get:
 *     summary: Xem lịch sử đánh giá của tôi (customer)
 *     tags: [Review]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách đánh giá cá nhân
 *
 * /reviews/public:
 *   get:
 *     summary: Lấy đánh giá công khai (cho trang chủ)
 *     tags: [Review]
 *     responses:
 *       200:
 *         description: Danh sách đánh giá tốt/bình thường
 */
router.get(
  "/my",
  authenticateJWT,
  restrictTo("customer"),
  reviewController.getMyReviews,
);

router.get(
  "/all",
  authenticateJWT,
  restrictTo("admin"),
  reviewController.getAllReviews,
);

/**
 * @swagger
 * /reviews/public:
 *   get:
 *     summary: Lấy danh sách đánh giá công khai (cho trang chủ)
 *     tags: [Review]
 *     responses:
 *       200:
 *         description: Danh sách đánh giá tốt/bình thường
 */
router.post(
  "/:bookingId",
  authenticateJWT,
  restrictTo("customer"),
  reviewController.submitReview,
);
router.patch(
  "/:id/status",
  authenticateJWT,
  restrictTo("admin"),
  reviewController.updateStatus,
);
router.post(
  "/:id/reply",
  authenticateJWT,
  restrictTo("admin"),
  reviewController.replyReview,
);
export default router;
