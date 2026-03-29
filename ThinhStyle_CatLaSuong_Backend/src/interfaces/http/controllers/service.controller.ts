import { Request, Response, NextFunction } from "express";
import { ServiceCategoryRepository } from "../../../infrastructure/repositories/ServiceCategoryRepository";
import { CreateServiceCategoryUseCase } from "../../../domain/use-cases/admin/category/CreateServiceCategory";
import { UpdateServiceCategoryUseCase } from "../../../domain/use-cases/admin/category/UpdateServiceCategory";
import { ToggleServiceCategoryActiveUseCase } from "../../../domain/use-cases/admin/category/ToggleServiceCategoryActive";
import { GetServiceCategoriesUseCase } from "../../../domain/use-cases/admin/category/GetServiceCategories";
import { toServiceCategoryResponse } from "../../../domain/entities/ServiceCategory";
import { CreateServiceUseCase } from "../../../domain/use-cases/admin/service/CreateService";
import { ServiceRepository } from "../../../infrastructure/repositories/ServiceRepository";
import { UpdateServiceUseCase } from "../../../domain/use-cases/admin/service/UpdateService";
import { ToggleServiceActiveUseCase } from "../../../domain/use-cases/admin/service/ToggleServiceActive";
import { toServiceResponse } from "../../../domain/entities/Service";
import { GetServicesUseCase } from "../../../domain/use-cases/admin/service/GetServicesUseCase";
import { StaffServiceRepository } from "../../../infrastructure/repositories/StaffServiceRepository";
import { AssignServiceToStaffUseCase } from "../../../domain/use-cases/admin/AssignServiceToStaff";
import { StaffRepository } from "../../../infrastructure/repositories/StaffRepository";
import { toStaffServiceResponse } from "../../../domain/entities/StaffService";
import { RemoveServiceFromStaffUseCase } from "../../../domain/use-cases/admin/RemoveServiceFromStaff";
import { ApiError } from "../../../shared/utils/ApiError";
import { uploadImage } from "../../../shared/utils/cloudinary";
import { DeleteServiceUseCase } from "../../../domain/use-cases/admin/service/DeleteService";
import { RestoreServiceUseCase } from "../../../domain/use-cases/admin/service/RestoreService";

// Khởi tạo Repositories
const categoryRepo = new ServiceCategoryRepository();
const serviceRepo = new ServiceRepository();
const staffServiceRepo = new StaffServiceRepository();
const createCategoryUseCase = new CreateServiceCategoryUseCase({
  categoryRepo,
});
const updateCategoryUseCase = new UpdateServiceCategoryUseCase({
  categoryRepo,
});
const toggleCategoryActiveUseCase = new ToggleServiceCategoryActiveUseCase({
  categoryRepo,
});
const getCategoriesUseCase = new GetServiceCategoriesUseCase({ categoryRepo });

const createServiceUseCase = new CreateServiceUseCase({
  serviceRepo,
  categoryRepo,
});
const updateServiceUseCase = new UpdateServiceUseCase({ serviceRepo });
const toggleServiceActiveUseCase = new ToggleServiceActiveUseCase({
  serviceRepo,
});
const getServicesUseCase = new GetServicesUseCase({ serviceRepo });
const assignServiceUseCase = new AssignServiceToStaffUseCase({
  staffServiceRepo,
  serviceRepo,
  staffRepo: new StaffRepository(),
});

const removeServiceUseCase = new RemoveServiceFromStaffUseCase(
  staffServiceRepo,
);
const deleteServiceUseCase = new DeleteServiceUseCase(serviceRepo);
const restoreServiceUseCase = new RestoreServiceUseCase(serviceRepo);
export const serviceController = {
  createCategory: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, orderIndex } = req.body;
      const created = await createCategoryUseCase.execute(name, orderIndex);
      res.status(201).json({
        success: true,
        data: toServiceCategoryResponse(created),
      });
    } catch (err) {
      next(err);
    }
  },

  updateCategory: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string; 
      const updates = req.body;
      const updated = await updateCategoryUseCase.execute(id, updates);
      res.json({ success: true, data: toServiceCategoryResponse(updated) });
    } catch (err) {
      next(err);
    }
  },

  toggleCategoryActive: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const id = req.params.id as string;
      const { isActive } = req.body;
      const updated = await toggleCategoryActiveUseCase.execute(id, isActive);
      res.json({ success: true, data: toServiceCategoryResponse(updated) });
    } catch (err) {
      next(err);
    }
  },

  getCategories: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const includeInactive = req.query.includeInactive?.toString() === "true";
      const categories = await getCategoriesUseCase.execute(includeInactive);
      res.json({
        success: true,
        data: categories.map(toServiceCategoryResponse),
      });
    } catch (err) {
      next(err);
    }
  },

  createService: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { categoryId, name, price, totalDuration, barberDuration } =
        req.body;

      let imageUrl = "";
      if (req.file) {
        imageUrl = await uploadImage(req.file, "services");
      }

      const created = await createServiceUseCase.execute(
        categoryId,
        name,
        Number(price),
        Number(totalDuration),
        Number(barberDuration),
        imageUrl,
      );

      res.status(201).json({ success: true, data: toServiceResponse(created) });
    } catch (err) {
      next(err);
    }
  },

  updateService: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const updates = { ...req.body };

      if (req.file) {
        updates.image = await uploadImage(req.file, "services");
      }

      if (updates.price) updates.price = Number(updates.price);
      if (updates.totalDuration)
        updates.totalDuration = Number(updates.totalDuration);
      if (updates.barberDuration)
        updates.barberDuration = Number(updates.barberDuration);

      const updated = await updateServiceUseCase.execute(id, updates);
      res.json({ success: true, data: toServiceResponse(updated) });
    } catch (err) {
      next(err);
    }
  },

  toggleServiceActive: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const id = req.params.id as string; // Fix lỗi TS
      const { isActive } = req.body;
      const updated = await toggleServiceActiveUseCase.execute(id, isActive);
      res.json({ success: true, data: toServiceResponse(updated) });
    } catch (err) {
      next(err);
    }
  },

  getServices: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const categoryId = req.query.categoryId?.toString();
      const services = await getServicesUseCase.execute({
        categoryId,
        includeInactive: true,
      });

      res.json({
        success: true,
        data: services.map(toServiceResponse),
      });
    } catch (err) {
      next(err);
    }
  },

  assignServiceToStaff: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { staffId, serviceId } = req.body;
      const assigned = await assignServiceUseCase.execute(staffId, serviceId);
      res.status(201).json({
        success: true,
        data: toStaffServiceResponse(assigned),
      });
    } catch (err) {
      next(err);
    }
  },

  removeServiceFromStaff: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const staffId = req.params.staffId as string;
      const serviceId = req.params.serviceId as string;

      if (typeof staffId !== "string" || typeof serviceId !== "string") {
        throw new ApiError(400, "Tham số không hợp lệ");
      }

      const result = await removeServiceUseCase.execute(staffId, serviceId);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (err) {
      next(err);
    }
  },
  deleteService: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      await deleteServiceUseCase.execute(id); // Gọi qua Use Case
      res.json({ success: true, message: "Đã chuyển dịch vụ vào thùng rác" });
    } catch (err) {
      next(err);
    }
  },

  restoreService: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      await restoreServiceUseCase.execute(id); // Gọi qua Use Case
      res.json({ success: true, message: "Đã khôi phục dịch vụ thành công" });
    } catch (err) {
      next(err);
    }
  },
};
