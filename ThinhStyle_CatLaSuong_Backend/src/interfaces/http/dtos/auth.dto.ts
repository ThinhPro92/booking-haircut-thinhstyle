// src/interfaces/http/dtos/auth.dto.ts
import { z } from "zod";

export const RegisterCustomerRequestSchema = z.object({
  phone: z
    .string()
    .regex(/^(0[3|5|7|8|9])[0-9]{8}$/, "Số điện thoại không hợp lệ"),
  name: z.string().min(2, "Tên phải ít nhất 2 ký tự").optional(),
});

export type RegisterCustomerRequest = z.infer<
  typeof RegisterCustomerRequestSchema
>;

export const RegisterCustomerResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  user: z.object({
    id: z.string(),
    name: z.string().optional(),
    phone: z.string(),
    role: z.enum(["customer", "staff", "admin"]),
    createdAt: z.date(),
  }),
});

export type RegisterCustomerResponse = z.infer<
  typeof RegisterCustomerResponseSchema
>;

export const SendOtpRequestSchema = z.object({
  phone: z
    .string()
    .regex(/^(0[3|5|7|8|9])[0-9]{8}$/, "Số điện thoại không hợp lệ"),
  action: z.enum(["register", "login", "reset_password"]),
});

export type SendOtpRequest = z.infer<typeof SendOtpRequestSchema>;

export const VerifyOtpRequestSchema = z.object({
  phone: z.string().regex(/^(0[3|5|7|8|9])[0-9]{8}$/),
  otp: z.string().length(6, "OTP phải là 6 chữ số"),
  action: z.enum(["register", "login", "reset_password"]),
  name: z.string().min(2).optional(), // chỉ cần khi register
  password: z.string().min(6).optional(), // nếu user muốn tạo pass ngay
});

export type VerifyOtpRequest = z.infer<typeof VerifyOtpRequestSchema>;

export const LoginByPasswordRequestSchema = z.object({
  identifier: z.string().min(1, "Vui lòng nhập số điện thoại hoặc email"),
  password: z.string().min(6, "Mật khẩu ít nhất 6 ký tự"),
});

export type LoginByPasswordRequest = z.infer<
  typeof LoginByPasswordRequestSchema
>;

export const LoginResponseSchema = z.object({
  success: z.boolean(),
  token: z.string(),
  user: z.object({
    id: z.string(),
    name: z.string(),
    phone: z.string(),
    role: z.enum(["customer", "staff", "admin"]),
    createdAt: z.date(),
  }),
});

export type LoginResponse = z.infer<typeof LoginResponseSchema>;

export const ChangePasswordRequestSchema = z
  .object({
    userId: z.string().optional(),
    oldPassword: z.string().min(6).optional(), // optional cho trường hợp mustChangePassword
    newPassword: z.string().min(6, "Mật khẩu mới ít nhất 6 ký tự"),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>;

export const ChangePasswordResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export type ChangePasswordResponse = z.infer<
  typeof ChangePasswordResponseSchema
>;

export const RegisterStaffRequestSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  name: z.string().min(2, "Tên phải ít nhất 2 ký tự"),
  staffRole: z.enum(["barber", "assistant", "admin"]),
});

export type RegisterStaffRequest = z.infer<typeof RegisterStaffRequestSchema>;

export const RegisterStaffResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  staff: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    role: z.literal("staff"),
    mustChangePassword: z.boolean(),
  }),
});

export type RegisterStaffResponse = z.infer<typeof RegisterStaffResponseSchema>;
