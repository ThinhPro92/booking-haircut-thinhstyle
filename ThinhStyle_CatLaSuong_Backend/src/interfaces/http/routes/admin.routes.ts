import { Router } from "express";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { restrictTo } from "../middlewares/role.middleware";
import { adminController } from "../controllers/admin.controller";
import multer from "multer";

const router = Router();

/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Thống kê dashboard admin
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: range
 *         schema:
 *           type: string
 *           enum: [today, week, month]
 *         default: today
 *     responses:
 *       200:
 *         description: Thống kê thành công
 */
router.get(
  "/dashboard",
  authenticateJWT,
  restrictTo("admin"),
  adminController.getDashboardStats,
);
router.get(
  "/staff/:staffId/working-hours",
  authenticateJWT,
  restrictTo("admin"),
  adminController.getStaffWorkingHours,
);
router.get(
  "/advanced-stats",
  authenticateJWT,
  restrictTo("admin"),
  adminController.getAdvancedStats,
);
router.get(
  "/chart-data",
  authenticateJWT,
  restrictTo("admin"),
  adminController.getChartData,
);
router.get(
  "/violations",
  authenticateJWT,
  restrictTo("admin"),
  adminController.getViolationsSummary,
);
router.get(
  "/customers/:customerId/violations",
  authenticateJWT,
  restrictTo("admin"),
  adminController.getViolationDetails,
);
// Lấy danh sách thợ (Admin view)
router.get(
  "/staffs",
  authenticateJWT,
  restrictTo("admin"),
  adminController.getAllStaffs,
);
const upload = multer({ storage: multer.memoryStorage() });
router.post(
  "/staffs",
  authenticateJWT,
  restrictTo("admin"),
  upload.single("avatar"),
  adminController.createStaff,
);
router.patch(
  "/staffs/:staffId",
  authenticateJWT,
  restrictTo("admin"),
  upload.single("avatar"),
  adminController.updateStaff,
);

router.post(
  "/staff-working-hours",
  authenticateJWT,
  restrictTo("admin"),
  adminController.createWorkingHour,
);

router.post(
  "/customers/:customerId/blacklist",
  authenticateJWT,
  restrictTo("admin"),
  adminController.blacklistCustomer,
);

export default router;
