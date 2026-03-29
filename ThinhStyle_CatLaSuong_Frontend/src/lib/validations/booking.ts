import { z } from "zod";

export const bookingSchema = z.object({
  staffId: z.string().min(1, "Vui lòng chọn thợ"),
  serviceIds: z.array(z.string()).min(1, "Chọn ít nhất 1 dịch vụ"),
  startTime: z.string().min(1, "Chọn thời gian"),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;
