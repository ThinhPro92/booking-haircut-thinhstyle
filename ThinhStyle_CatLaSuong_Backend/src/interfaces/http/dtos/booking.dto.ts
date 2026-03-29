import { z } from "zod";
import dayjs from "../../../shared/configs/dayjs";

export const CreateBookingRequestSchema = z.object({
  staffId: z.string().length(24, "ID nhân viên không hợp lệ"),
  serviceIds: z
    .array(z.string().length(24))
    .min(1, "Phải chọn ít nhất 1 dịch vụ"),
  startTime: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), {
      message: "Định dạng thời gian không hợp lệ",
    })
    .transform((val) => {
      // Nếu chuỗi không có múi giờ, ta coi nó là giờ VN (UTC+7)
      // Cách này giúp Postman gửi 15:00 thì hệ thống hiểu đúng 15:00 VN
      return dayjs(val).toDate();
    }),
});

export type CreateBookingRequest = z.infer<typeof CreateBookingRequestSchema>;

export const GetMyBookingsQuerySchema = z.object({
  status: z
    .enum([
      "pending",
      "confirmed",
      "in_progress",
      "completed",
      "cancelled",
      "no_show",
    ])
    .array()
    .optional(),
});

export type GetMyBookingsQuery = z.infer<typeof GetMyBookingsQuerySchema>;
