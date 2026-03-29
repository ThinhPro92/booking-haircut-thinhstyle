import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().min(1, "Vui lòng nhập email hoặc số điện thoại"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

export const registerSchema = z.object({
  phone: z
    .string()
    .regex(/(84|0[3|5|7|8|9])+([0-9]{8})\b/g, "Số điện thoại không hợp lệ"),
  name: z.string().min(2, "Tên quá ngắn"),
  email: z.string().email("Email không hợp lệ").optional().or(z.literal("")),
  otp: z.string().length(6, "Mã OTP phải có 6 số"),
});
