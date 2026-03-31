import { Request, Response, NextFunction } from "express";
import { ApiError } from "../../../shared/utils/ApiError";
import { uploadImage } from "../../../shared/utils/cloudinary";
import { UserModel } from "../../../infrastructure/database/models/User.model";
import { toViolationLogResponse } from "../../../domain/entities/ViolationLog";
import { createStaff, toStaffResponse } from "../../../domain/entities/Staff";
import { AdminFactory } from "./factories/AdminFactory";

export const adminController = {
  getDashboardStats: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { range = "today" } = req.query;
      const useCase = AdminFactory.getGetDashboardStatsUseCase();
      const stats = await useCase.execute(range as "today" | "week" | "month");

      res.json({
        success: true,
        data: stats,
      });
    } catch (err) {
      next(err);
    }
  },
  getStaffWorkingHours: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const staffId = req.params.staffId as string;
      const useCase = AdminFactory.getGetStaffWorkingHoursUseCase();
      const hours = await useCase.execute(staffId);
      res.json({
        success: true,
        data: hours,
      });
    } catch (err) {
      next(err);
    }
  },

  createWorkingHour: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const adminId = req.user?.id;

      const { staffId, dayOfWeek, daysOfWeek, startTime, endTime, isDayOff } =
        req.body;

      const rawDays = daysOfWeek || dayOfWeek;

      let formattedDays: number[];
      if (Array.isArray(rawDays)) {
        formattedDays = rawDays.map((d) => Number(d));
      } else {
        formattedDays = [Number(rawDays)];
      }

      if (formattedDays.some((d) => d < 0 || d > 6)) {
        throw new ApiError(
          400,
          "Ngày trong tuần phải nằm trong khoảng từ 0 (CN) đến 6 (T7)",
        );
      }

      const useCase = AdminFactory.getCreateStaffWorkingHourUseCase();
      const created = await useCase.execute(
        adminId!,
        staffId,
        formattedDays,
        startTime,
        endTime,
        isDayOff,
      );

      res.status(201).json({
        success: true,
        data: created,
      });
    } catch (err) {
      next(err);
    }
  },
  getAdvancedStats: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const useCase = AdminFactory.getGetAdvancedDashboardStatsUseCase();
      const stats = await useCase.execute();
      res.json({
        success: true,
        data: stats,
      });
    } catch (err) {
      next(err);
    }
  },
  getChartData: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const useCase = AdminFactory.getGetChartDataUseCase();
      const data = await useCase.execute();
      res.json({
        success: true,
        data,
      });
    } catch (err) {
      next(err);
    }
  },
  getViolationsSummary: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userRepo = AdminFactory.getUserRepository();
      const users = await userRepo.findViolators();

      res.json({
        success: true,
        data: users.map((u) => ({
          customerId: u.id,
          customerName: u.name,
          violationCount: u.violationCount,
          isBlacklisted: !u.isActive,
        })),
      });
    } catch (err) {
      next(err);
    }
  },
  getViolationDetails: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const customerId = req.params.customerId as string;
      const useCase = AdminFactory.getGetViolationDetailsUseCase();
      const details = await useCase.execute(customerId);

      res.json({
        success: true,
        data: {
          violationCount: details.violationCount,
          isBlacklisted: details.isBlacklisted,
          blacklistReason: details.blacklistReason,
          logs: details.logs.map(toViolationLogResponse),
        },
      });
    } catch (err) {
      next(err);
    }
  },

  blacklistCustomer: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const customerId = req.params.customerId as string;
      const { reason, isBlacklist } = req.body;

      const useCase = AdminFactory.getBlacklistCustomerUseCase();
      const updatedUser = await useCase.execute(
        customerId,
        reason,
        isBlacklist,
      );

      res.json({
        success: true,
        message: isBlacklist ? "Đã chặn khách hàng" : "Đã bỏ chặn khách hàng",
        data: updatedUser,
      });
    } catch (err) {
      next(err);
    }
  },
  getAllStaffs: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const staffRepo = AdminFactory.getStaffRepository();
      const staffs = await staffRepo.findAll();
      res.json({
        success: true,
        data: staffs,
      });
    } catch (err) {
      next(err);
    }
  },
  createStaff: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const adminId = req.user?.id;
      if (!adminId) throw new ApiError(401, "Không xác thực được admin");

      const { name, email } = req.body;

      let avatarUrl = "";
      if (req.file) {
        avatarUrl = await uploadImage(req.file, "staffs");
      }

      const useCase = AdminFactory.getRegisterStaffUseCase();
      const { user, staff } = await useCase.execute(
        adminId,
        email,
        name,
        "barber",
        avatarUrl,
      );

      res.status(201).json({
        success: true,
        message: "Tạo tài khoản thợ thành công. Mật khẩu mặc định: 123456",
        data: { user, staff },
      });
    } catch (err) {
      next(err);
    }
  },
  updateStaff: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const staffId = req.params.staffId as string;
      const { name, role, isActive, isBookable } = req.body;

      const staffRepo = AdminFactory.getStaffRepository();
      const bookingRepo = AdminFactory.getBookingRepository();

      const currentStaff = await staffRepo.findById(staffId);
      if (!currentStaff) throw new ApiError(404, "Không tìm thấy thợ");
      const isDisabling =
        (isActive === false && currentStaff.isActive === true) ||
        (isBookable === false && currentStaff.isBookable === true);

      if (isDisabling) {
        const result = await bookingRepo.findAll({
          staffId: staffId,
          status: { $in: ["pending", "confirmed"] },
        });
        const actualStaffBookings = result.bookings.filter(
          (b: any) => b.staffId.toString() === staffId.toString(),
        );

        const pendingCount = actualStaffBookings.length;

        console.log(`Thợ ${staffId} có ${pendingCount} lịch thực tế`);

        if (pendingCount > 0) {
          throw new ApiError(
            400,
            `Không thể tạm dừng thợ này vì đang có ${pendingCount} lịch hẹn chưa hoàn thành.`,
          );
        }
      }
      let avatarUrl = undefined;
      if (req.file) {
        avatarUrl = await uploadImage(req.file, "staffs");
      }

      await UserModel.findByIdAndUpdate(currentStaff.userId, {
        ...(name && { name }),
        ...(avatarUrl && { avatar: avatarUrl }),
      });

      const updatedStaffEntity = createStaff({
        ...currentStaff,
        role: role ?? currentStaff.role,
        isActive: isActive !== undefined ? isActive : currentStaff.isActive,
        isBookable:
          isBookable !== undefined ? isBookable : currentStaff.isBookable,
        id: staffId,
      });

      const updated = await staffRepo.update(updatedStaffEntity);

      res.json({
        success: true,
        message: "Cập nhật thông tin thợ thành công",
        data: toStaffResponse(updated),
      });
    } catch (err) {
      next(err);
    }
  },
};
