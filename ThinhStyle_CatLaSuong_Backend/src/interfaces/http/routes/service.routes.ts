import { Router } from "express";
import { validate } from "../../../shared/middlewares/validate.middleware";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { restrictTo } from "../middlewares/role.middleware";
import { serviceController } from "../controllers/service.controller";
import {
  CreateCategoryRequestSchema,
  UpdateCategoryRequestSchema,
  ToggleCategoryActiveRequestSchema,
  CreateServiceRequestSchema,
  UpdateServiceRequestSchema,
  ToggleServiceActiveRequestSchema,
} from "../dtos/service.dto";
import { upload } from "../controllers/blog.controller";

const router = Router();

router.get("/categories", serviceController.getCategories);
router.get("/", serviceController.getServices);
/**
 * @swagger
 * /services/categories:
 *   post:
 *     summary: Tạo danh mục dịch vụ mới (admin)
 *     tags: [Service]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCategoryRequest'
 *     responses:
 *       201:
 *         description: Tạo thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     isActive:
 *                       type: boolean
 *                     orderIndex:
 *                       type: number
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Chưa xác thực
 *       403:
 *         description: Không có quyền (chỉ admin)
 *       409:
 *         description: Tên danh mục đã tồn tại
 */
router.post(
  "/categories",
  authenticateJWT,
  restrictTo("admin"),
  validate(CreateCategoryRequestSchema),
  serviceController.createCategory,
);

// Các route còn lại giữ nguyên
/**
 * @swagger
 * /services/categories/{id}:
 *   put:
 *     summary: Cập nhật danh mục (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCategoryRequest'
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *
 *   patch:
 *     summary: Ẩn/hiện danh mục (toggle active - admin)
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
 *             $ref: '#/components/schemas/ToggleCategoryActiveRequest'
 *     responses:
 *       200:
 *         description: Toggle thành công
 */

/**
 * @swagger
 * /services/categories:
 *   get:
 *     summary: Lấy danh sách danh mục (admin xem tất cả, public xem active)
 *     parameters:
 *       - in: query
 *         name: includeInactive
 *         schema:
 *           type: boolean
 *         description: Admin có thể truyền true để xem cả danh mục ẩn
 *     responses:
 *       200:
 *         description: Danh sách danh mục
 */

router.put(
  "/categories/:id",
  authenticateJWT,
  restrictTo("admin"),
  validate(UpdateCategoryRequestSchema),
  serviceController.updateCategory,
);

router.patch(
  "/categories/:id",
  authenticateJWT,
  restrictTo("admin"),
  validate(ToggleCategoryActiveRequestSchema),
  serviceController.toggleCategoryActive,
);

/**
 * @swagger
 * /services:
 *   post:
 *     summary: Tạo dịch vụ mới (admin)
 *     tags: [Service]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateServiceRequest'
 *     responses:
 *       201:
 *         description: Tạo dịch vụ thành công
 */
router.post(
  "/",
  authenticateJWT,
  restrictTo("admin"),
  upload.single("image"), // 1. Giải mã form-data trước (Lấy text bỏ vào req.body, lấy file bỏ vào req.file)
  (req, res, next) => {
    // Vì form-data gửi lên mọi thứ đều là string, ta phải convert số trước khi Zod check
    if (req.body.price) req.body.price = Number(req.body.price);
    if (req.body.totalDuration)
      req.body.totalDuration = Number(req.body.totalDuration);
    if (req.body.barberDuration)
      req.body.barberDuration = Number(req.body.barberDuration);
    next();
  },
  validate(CreateServiceRequestSchema), // 2. Bây giờ Zod mới có data để check
  serviceController.createService,
);

router.put(
  "/:id",
  authenticateJWT,
  restrictTo("admin"),
  upload.single("image"), // Thêm vào đây
  (req, res, next) => {
    if (req.body.price) req.body.price = Number(req.body.price);
    if (req.body.totalDuration)
      req.body.totalDuration = Number(req.body.totalDuration);
    if (req.body.barberDuration)
      req.body.barberDuration = Number(req.body.barberDuration);
    next();
  },
  validate(UpdateServiceRequestSchema),
  serviceController.updateService,
);

router.patch(
  "/:id",
  authenticateJWT,
  restrictTo("admin"),
  validate(ToggleServiceActiveRequestSchema),
  serviceController.toggleServiceActive,
);

/**
 * @swagger
 * /services/assign:
 *   post:
 *     summary: Gán dịch vụ cho nhân viên (admin)
 *     tags: [Service]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - staffId
 *               - serviceId
 *             properties:
 *               staffId:
 *                 type: string
 *               serviceId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Gán thành công
 */
router.post(
  "/assign",
  authenticateJWT,
  restrictTo("admin"),
  serviceController.assignServiceToStaff,
);

// Hủy gán dịch vụ
router.delete(
  "/unassign-staff/:staffId/:serviceId", // Tên staffId và serviceId ở đây
  authenticateJWT,
  restrictTo("admin"),
  serviceController.removeServiceFromStaff,
);
// Xóa mềm
router.delete(
  "/:id",
  authenticateJWT,
  restrictTo("admin"),
  serviceController.deleteService,
);

// Khôi phục
router.post(
  "/:id/restore",
  authenticateJWT,
  restrictTo("admin"),
  serviceController.restoreService,
);
export default router;
