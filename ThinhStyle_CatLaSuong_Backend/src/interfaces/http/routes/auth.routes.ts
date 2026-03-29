// src/interfaces/http/routes/auth.routes.ts
import { Router } from "express";
import { validate } from "../../../shared/middlewares/validate.middleware";
import {
  SendOtpRequestSchema,
  VerifyOtpRequestSchema,
  LoginByPasswordRequestSchema,
  ChangePasswordRequestSchema,
} from "../dtos/auth.dto";
import { authController } from "../controllers/auth.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Xác thực người dùng (OTP + Password hybrid)
 */

const router = Router();

// Lấy thông tin cá nhân (Profile)
router.get("/me", authenticateJWT, authController.getMe);
/**
 * @swagger
 * /auth/send-otp:
 *   post:
 *     summary: Gửi mã OTP đến số điện thoại
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phone
 *               - action
 *             properties:
 *               phone:
 *                 type: string
 *                 example: "0912345678"
 *               action:
 *                 type: string
 *                 enum: [register, login, reset_password]
 *                 example: "register"
 *     responses:
 *       200:
 *         description: OTP đã gửi (xem console để lấy mã giả lập)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       409:
 *         description: Số điện thoại đã đăng ký (khi action=register)
 *       404:
 *         description: Số điện thoại chưa đăng ký (khi action=login/reset)
 */
router.post(
  "/send-otp",
  validate(SendOtpRequestSchema),
  authController.sendOtp,
);

/**
 * @swagger
 * /auth/verify-otp:
 *   post:
 *     summary: Xác thực OTP và xử lý register/login/reset
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phone
 *               - otp
 *               - action
 *             properties:
 *               phone:
 *                 type: string
 *                 example: "0912345678"
 *               otp:
 *                 type: string
 *                 example: "123456"
 *               action:
 *                 type: string
 *                 enum: [register, login, reset_password]
 *               name:
 *                 type: string
 *                 example: "Nguyễn Văn Thịnh"  # chỉ cần khi register
 *               password:
 *                 type: string
 *                 example: "newpass123"  # dùng cho reset_password nếu cần
 *     responses:
 *       200:
 *         description: Xác thực thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 token:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     phone:
 *                       type: string
 *                     role:
 *                       type: string
 *       401:
 *         description: OTP không hợp lệ hoặc hết hạn
 */
router.post(
  "/verify-otp",
  validate(VerifyOtpRequestSchema),
  authController.verifyOtp,
);

/**
 * @swagger
 * /auth/login-password:
 *   post:
 *     summary: Đăng nhập bằng số điện thoại và mật khẩu
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phone
 *               - password
 *             properties:
 *               phone:
 *                 type: string
 *                 example: "0912345678"
 *               password:
 *                 type: string
 *                 example: "password123"
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 token:
 *                   type: string
 *                 user:
 *                   type: object
 *       401:
 *         description: Sai số điện thoại hoặc mật khẩu
 *       423:
 *         description: Phải đổi mật khẩu trước (staff lần đầu)
 */
router.post(
  "/login-password",
  validate(LoginByPasswordRequestSchema),
  authController.loginByPassword,
);

/**
 * @swagger
 * /auth/change-password:
 *   post:
 *     summary: Đổi mật khẩu (yêu cầu JWT)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - newPassword
 *               - confirmPassword
 *             properties:
 *               oldPassword:
 *                 type: string
 *                 example: "oldpass123"  # optional nếu mustChangePassword=true
 *               newPassword:
 *                 type: string
 *                 example: "newstrongpass456"
 *               confirmPassword:
 *                 type: string
 *                 example: "newstrongpass456"
 *     responses:
 *       200:
 *         description: Đổi mật khẩu thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       401:
 *         description: Không có token hoặc token không hợp lệ
 *       400:
 *         description: Mật khẩu cũ sai hoặc confirm không khớp
 */
router.post(
  "/change-password",
  authenticateJWT,
  validate(ChangePasswordRequestSchema),
  authController.changePassword,
);

/**
 * @swagger
 * /auth/register-staff:
 *   post:
 *     summary: Admin tạo tài khoản nhân viên (staff)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - name
 *               - staffRole
 *             properties:
 *               email:
 *                 type: string
 *                 example: "thotest@example.com"
 *               name:
 *                 type: string
 *                 example: "Thợ Test"
 *               staffRole:
 *                 type: string
 *                 enum: [barber, assistant, admin]
 *                 example: "barber"
 *     responses:
 *       201:
 *         description: Tạo nhân viên thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 staff:
 *                   type: object
 *       401:
 *         description: Chưa xác thực hoặc không phải admin
 *       403:
 *         description: Không có quyền
 *       409:
 *         description: Email đã tồn tại
 */

export default router;
