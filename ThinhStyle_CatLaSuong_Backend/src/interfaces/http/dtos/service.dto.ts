import { z } from "zod";

export const CreateCategoryRequestSchema = z.object({
  name: z.string().min(2, "Tên danh mục ít nhất 2 ký tự"),
  orderIndex: z.number().int().min(0).optional(),
});

export type CreateCategoryRequest = z.infer<typeof CreateCategoryRequestSchema>;

export const CategoryResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  isActive: z.boolean(),
  orderIndex: z.number(),
  createdAt: z.date(),
});

export const UpdateCategoryRequestSchema = z.object({
  name: z.string().min(2).optional(),
  orderIndex: z.number().int().min(0).optional(),
});

export type UpdateCategoryRequest = z.infer<typeof UpdateCategoryRequestSchema>;

export const ToggleCategoryActiveRequestSchema = z.object({
  isActive: z.boolean(),
});

export type ToggleCategoryActiveRequest = z.infer<
  typeof ToggleCategoryActiveRequestSchema
>;

export const CategoryListResponseSchema = z.array(CategoryResponseSchema);

export const CreateServiceRequestSchema = z.object({
  categoryId: z.string().min(24, "ID danh mục không hợp lệ"),
  name: z.string().min(2, "Tên dịch vụ ít nhất 2 ký tự"),
  price: z.number().int().min(0, "Giá phải >= 0"),
  image: z.string().optional(),
  totalDuration: z.number().int().min(5, "Thời gian tổng ít nhất 5 phút"),
  barberDuration: z.number().int().min(5, "Thời gian barber ít nhất 5 phút"),
});

export type CreateServiceRequest = z.infer<typeof CreateServiceRequestSchema>;

export const UpdateServiceRequestSchema = z.object({
  categoryId: z.string().min(24).optional(),
  name: z.string().min(2).optional(),
  price: z.number().int().min(0).optional(),
  totalDuration: z.number().int().min(5).optional(),
  barberDuration: z.number().int().min(5).optional(),
});

export type UpdateServiceRequest = z.infer<typeof UpdateServiceRequestSchema>;

export const ServiceResponseSchema = z.object({
  id: z.string(),
  categoryId: z.string(),
  name: z.string(),
  price: z.number(),
  image: z.string().optional(),
  totalDuration: z.number(),
  barberDuration: z.number(),
  isActive: z.boolean(),
  createdAt: z.date(),
});

export const ToggleServiceActiveRequestSchema = z.object({
  isActive: z.boolean(),
});

export type ToggleServiceActiveRequest = z.infer<
  typeof ToggleServiceActiveRequestSchema
>;
