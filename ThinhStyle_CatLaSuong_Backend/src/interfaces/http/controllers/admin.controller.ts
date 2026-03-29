import { Request, Response, NextFunction } from "express";
import { GetDashboardStatsUseCase } from "../../../domain/use-cases/admin/GetDashboardStats";
import { BookingRepository } from "../../../infrastructure/repositories/BookingRepository";
import { ServiceRepository } from "../../../infrastructure/repositories/ServiceRepository";
import { StaffRepository } from "../../../infrastructure/repositories/StaffRepository";
import { CreateStaffWorkingHourUseCase } from "../../../domain/use-cases/admin/CreateStaffWorkingHour";
import { GetStaffWorkingHoursUseCase } from "../../../domain/use-cases/admin/GetStaffWorkingHours";
import { StaffWorkingHourRepository } from "../../../infrastructure/repositories/StaffWorkingHourRepository";
import { GetAdvancedDashboardStatsUseCase } from "../../../domain/use-cases/admin/GetAdvancedDashboardStats";
import { GetChartDataUseCase } from "../../../domain/use-cases/admin/GetChartData";
import { GetViolationDetailsUseCase } from "../../../domain/use-cases/admin/GetViolationDetails";
import { ViolationLogRepository } from "../../../infrastructure/repositories/ViolationLogRepository";
import { ApiError } from "../../../shared/utils/ApiError";
import { UserRepository } from "../../../infrastructure/repositories/UserRepository";
import { toViolationLogResponse } from "../../../domain/entities/ViolationLog";
import { BlacklistCustomerUseCase } from "../../../domain/use-cases/admin/BlacklistCustomer";
import { StaffProps } from "../../../domain/entities/types";
import { createStaff, toStaffResponse } from "../../../domain/entities/Staff";
import { RegisterStaffUseCase } from "../../../domain/use-cases/auth/RegisterStaff";
import { uploadImage } from "../../../shared/utils/cloudinary";
import { UserModel } from "../../../infrastructure/database/models/User.model";

const registerStaffUseCase = new RegisterStaffUseCase({
  userRepository: new UserRepository(),
  staffRepository: new StaffRepository(),
});
const bookingRepo = new BookingRepository();
const staffRepo = new StaffRepository();
const getDashboardStatsUseCase = new GetDashboardStatsUseCase({
  bookingRepo,
  serviceRepo: new ServiceRepository(),
  staffRepo: staffRepo,
});
const createWorkingHourUseCase = new CreateStaffWorkingHourUseCase({
  workingHourRepo: new StaffWorkingHourRepository(),
  staffRepo: new StaffRepository(),
});

const getWorkingHoursUseCase = new GetStaffWorkingHoursUseCase({
  workingHourRepo: new StaffWorkingHourRepository(),
});
const getAdvancedStatsUseCase = new GetAdvancedDashboardStatsUseCase({
  bookingRepo,
});
const getChartDataUseCase = new GetChartDataUseCase({
  bookingRepo: new BookingRepository(),
});
const violationLogRepo = new ViolationLogRepository();
const getViolationDetailsUseCase = new GetViolationDetailsUseCase({
  userRepo: new UserRepository(),
  violationLogRepo,
});
const blacklistCustomerUseCase = new BlacklistCustomerUseCase({
  userRepo: new UserRepository(),
});

export const adminController = {
  getDashboardStats: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { range = "today" } = req.query;
      const stats = await getDashboardStatsUseCase.execute(
        range as "today" | "week" | "month",
      );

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

      const hours = await getWorkingHoursUseCase.execute(staffId);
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

      const created = await createWorkingHourUseCase.execute(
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
      const stats = await getAdvancedStatsUseCase.execute();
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
      const data = await getChartDataUseCase.execute();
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
      const userRepo = new UserRepository();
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

      const details = await getViolationDetailsUseCase.execute(customerId);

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

      const updatedUser = await blacklistCustomerUseCase.execute(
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
      const staffs = await staffRepo.findAll(); // Hết lỗi findAll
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

      const { user, staff } = await registerStaffUseCase.execute(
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
