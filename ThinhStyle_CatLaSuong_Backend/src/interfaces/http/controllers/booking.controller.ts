import { Request, Response, NextFunction } from "express";
import { BookingRepository } from "../../../infrastructure/repositories/BookingRepository";
import { ServiceRepository } from "../../../infrastructure/repositories/ServiceRepository";
import { StaffRepository } from "../../../infrastructure/repositories/StaffRepository";
import { CreateBookingUseCase } from "../../../domain/use-cases/booking/CreateBooking";
import { toBookingResponse } from "../../../domain/entities/Booking";
import { BookingServiceRepository } from "../../../infrastructure/repositories/BookingServiceRepository";
import { BookingPhaseRepository } from "../../../infrastructure/repositories/BookingPhaseRepository";
import { ServicePhaseRepository } from "../../../infrastructure/repositories/ServicePhaseRepository";
import { StaffWorkingHourRepository } from "../../../infrastructure/repositories/StaffWorkingHourRepository";
import { GetMyBookingsUseCase } from "../../../domain/use-cases/booking/GetMyBookings";
import { BookingStatus } from "../../../domain/entities/types";
import { ApiError } from "../../../shared/utils/ApiError";
import { GetStaffBookingsUseCase } from "../../../domain/use-cases/booking/GetStaffBookings";
import { ConfirmBookingUseCase } from "../../../domain/use-cases/booking/ConfirmBooking";
import { CancelBookingUseCase } from "../../../domain/use-cases/booking/CancelBooking";
import { io } from "../../../server";
import { CheckInBookingUseCase } from "../../../domain/use-cases/booking/CheckInBooking";
import { CompleteBookingUseCase } from "../../../domain/use-cases/booking/CompleteBooking";
import { BookingLogRepository } from "../../../infrastructure/repositories/BookingLogRepository";
import { toBookingLogResponse } from "../../../domain/entities/BookingLog";
import { CheckInByQRUseCase } from "../../../domain/use-cases/booking/CheckInByQR";
import { GetAvailableSlotsUseCase } from "../../../domain/use-cases/booking/GetAvailableSlots";
import { GetAllBookingsUseCase } from "../../../domain/use-cases/booking/GetAllBookings";
import { UpdateBookingUseCase } from "../../../domain/use-cases/booking/UpdateBooking";

const bookingRepo = new BookingRepository();
const bookingLogRepo = new BookingLogRepository();
const bookingServiceRepo = new BookingServiceRepository();
const bookingPhaseRepo = new BookingPhaseRepository();
const servicePhaseRepo = new ServicePhaseRepository();
const getMyBookingsUseCase = new GetMyBookingsUseCase({ bookingRepo });
const getStaffBookingsUseCase = new GetStaffBookingsUseCase({ bookingRepo });
const staffRepo = new StaffRepository();
const getAvailableSlotsUseCase = new GetAvailableSlotsUseCase(
  bookingRepo,
  new StaffWorkingHourRepository(),
  new ServiceRepository(),
);
const getAllBookingsUseCase = new GetAllBookingsUseCase(bookingRepo);
const createBookingUseCase = new CreateBookingUseCase({
  bookingRepo,
  serviceRepo: new ServiceRepository(),
  staffRepo: new StaffRepository(),
  servicePhaseRepo,
  bookingServiceRepo,
  bookingPhaseRepo,
  staffWorkingHourRepo: new StaffWorkingHourRepository(),
  bookingLogRepo,
});
const confirmBookingUseCase = new ConfirmBookingUseCase({
  bookingRepo,
  bookingLogRepo,
});
const cancelBookingUseCase = new CancelBookingUseCase({
  bookingRepo,
  bookingLogRepo,
});
const checkInBookingUseCase = new CheckInBookingUseCase({
  bookingRepo,
  bookingLogRepo,
});
const completeBookingUseCase = new CompleteBookingUseCase({
  bookingRepo,
  bookingServiceRepo,
  serviceRepo: new ServiceRepository(),
  bookingLogRepo,
});
const checkInByQRUseCase = new CheckInByQRUseCase({
  bookingRepo,
  bookingLogRepo,
});
const updateBookingUseCase = new UpdateBookingUseCase(bookingRepo);
export const bookingController = {
  createBooking: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      if (!user || !user.id)
        throw new ApiError(401, "Chưa xác thực người dùng");

      const { customerId, staffId, serviceIds, startTime } = req.body;

      const isAdmin = user.role === "admin";
      const targetCustomerId = isAdmin ? customerId || user.id : user.id;
      const booking = await createBookingUseCase.execute(
        targetCustomerId,
        staffId,
        serviceIds,
        startTime,
        isAdmin,
      );

      let qrCodeBase64 = "";
      try {
        qrCodeBase64 = await checkInByQRUseCase.generateQR(booking.id!);
      } catch (qrErr) {
        console.error("QR Generation failed but booking was created", qrErr);
      }

      res.status(201).json({
        success: true,
        data: toBookingResponse(booking),
        qrCode: qrCodeBase64,
      });
    } catch (err) {
      next(err);
    }
  },
  getAvailableSlots: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { staffId, serviceIds, date } = req.query;

      const slots = await getAvailableSlotsUseCase.execute(
        staffId as string,
        (serviceIds as string).split(","),
        date as string,
      );

      res.json({
        success: true,
        data: slots,
      });
    } catch (err) {
      next(err);
    }
  },
  getAllBookings: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (req.user?.role !== "admin") {
        throw new ApiError(
          403,
          "Chỉ Admin mới có quyền truy cập tất cả lịch hẹn",
        );
      }

      const {
        status,
        date,
        sortBy,
        sortOrder,
        limit = "10",
        skip = "0",
        search,
      } = req.query;

      const statuses = status
        ? ((Array.isArray(status) ? status : [status]) as BookingStatus[])
        : undefined;

      const result = await getAllBookingsUseCase.execute({
        status: statuses,
        date: date as string,
        sortBy: sortBy as string,
        sortOrder: sortOrder as "asc" | "desc",
        limit: parseInt(limit as string, 10),
        skip: parseInt(skip as string, 10),
        search: search as string,
      });

      res.json({
        success: true,
        data: result.bookings.map(toBookingResponse),
        total: result.total,
        limit: result.bookings.length,
        skip: parseInt(skip as string, 10),
      });
    } catch (err) {
      next(err);
    }
  },
  getMyBookings: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const customerId = req.user?.id;
      if (!customerId) throw new ApiError(401, "Chưa xác thực");

      const { status, sortBy, sortOrder, limit = "10", skip = "0" } = req.query;

      const statuses = status
        ? ((Array.isArray(status) ? status : [status]) as BookingStatus[])
        : undefined;

      const bookingsResult = await getMyBookingsUseCase.execute(customerId, {
        status: statuses,
        sortBy: sortBy as "startTime" | "createdAt" | undefined,
        sortOrder: sortOrder as "asc" | "desc" | undefined,
        limit: parseInt(limit as string, 10),
        skip: parseInt(skip as string, 10),
      });

      res.json({
        success: true,
        data: bookingsResult.bookings.map(toBookingResponse),
        total: bookingsResult.total,
        limit: bookingsResult.bookings.length,
        skip: parseInt(skip as string, 10),
      });
    } catch (err) {
      next(err);
    }
  },
  getBookingById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const booking = await bookingRepo.findById(id);

      if (!booking) {
        throw new ApiError(404, "Lịch hẹn không tồn tại");
      }

      const userId = req.user?.id;
      if (req.user?.role !== "admin" && booking.customerId !== userId) {
        throw new ApiError(403, "Bạn không có quyền xem lịch hẹn này");
      }

      res.json({
        success: true,
        data: toBookingResponse(booking),
      });
    } catch (err) {
      next(err);
    }
  },
  getStaffBookings: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) throw new ApiError(401, "Chưa xác thực");

      const staff = await staffRepo.findByUserId(userId);

      if (!staff) {
        throw new ApiError(403, "Tài khoản này không phải là nhân viên");
      }

      const realStaffId = staff.id!;

      const {
        status,
        date,
        sortBy,
        sortOrder,
        limit = "10",
        skip = "0",
      } = req.query;

      const statuses = status
        ? ((Array.isArray(status) ? status : [status]) as BookingStatus[])
        : undefined;
      const queryDate = date ? new Date(date as string) : undefined;

      const result = await getStaffBookingsUseCase.execute(realStaffId, {
        status: statuses,
        date: queryDate,
        sortBy: sortBy as any,
        sortOrder: sortOrder as any,
        limit: parseInt(limit as string, 10),
        skip: parseInt(skip as string, 10),
      });

      res.json({
        success: true,
        data: result.bookings.map(toBookingResponse),
        total: result.total,
        limit: result.bookings.length,
        skip: parseInt(skip as string, 10),
      });
    } catch (err) {
      next(err);
    }
  },

  confirmBooking: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const actorRole = req.user?.role;
      if (!userId || !actorRole) throw new ApiError(401, "Chưa xác thực");

      const id = req.params.id as string;

      let actorId = userId;
      if (actorRole === "staff") {
        const staff = await staffRepo.findByUserId(userId);
        if (!staff) throw new ApiError(403, "Không tìm thấy hồ sơ nhân viên");
        actorId = staff.id!;
      }

      const confirmed = await confirmBookingUseCase.execute(
        id,
        actorId,
        actorRole,
      );
      io.to(`user:${confirmed.customerId}`).emit("booking:updated", {
        bookingId: id,
        status: "confirmed",
        message: "Lịch hẹn của bạn đã được xác nhận!",
        booking: toBookingResponse(confirmed),
      });

      io.to(`staff:${confirmed.staffId}`).emit("booking:updated", {
        bookingId: id,
        status: "confirmed",
        message: "Bạn đã xác nhận lịch hẹn",
      });

      res.json({
        success: true,
        message: "Lịch hẹn đã được xác nhận",
        data: toBookingResponse(confirmed),
      });
    } catch (err) {
      next(err);
    }
  },
  getBookingServices: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const id = req.params.id as string;
      const serviceLinks = await bookingServiceRepo.findByBookingId(id);

      const serviceRepo = new ServiceRepository();

      const services = await Promise.all(
        serviceLinks.map(async (link) => {
          const s = await serviceRepo.findById(link.serviceId);
          return s
            ? {
                id: s.id,
                name: s.name,
                price: s.price,
              }
            : null;
        }),
      );

      res.json({
        success: true,
        data: services.filter((s) => s !== null),
      });
    } catch (err) {
      next(err);
    }
  },
  cancelBooking: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const actorRole = req.user?.role;
      if (!userId || !actorRole) throw new ApiError(401, "Chưa xác thực");

      const id = req.params.id as string;
      const reason = String(req.body.reason || "");

      let actorId = userId;
      if (actorRole === "staff") {
        const staff = await staffRepo.findByUserId(userId);
        if (!staff) throw new ApiError(403, "Không tìm thấy hồ sơ nhân viên");
        actorId = staff.id!;
      }

      const cancelled = await cancelBookingUseCase.execute(
        id,
        actorId,
        actorRole,
        reason,
      );
      if (actorRole === "customer" && cancelled.violationApplied! > 0) {
        //  logic kiểm tra tổng lỗi ở đây nếu UseCase chưa làm
        // await userRepo.checkAndDisableAccount(userId);
      }

      io.to(`user:${cancelled.customerId}`).emit("booking:updated", {
        bookingId: id,
        status: "cancelled",
        message: `Lịch hẹn đã bị hủy. Lý do: ${reason}`,
        booking: toBookingResponse(cancelled),
      });

      // Emit cho thợ
      io.to(`staff:${cancelled.staffId}`).emit("booking:updated", {
        bookingId: id,
        status: "cancelled",
        message: "Lịch hẹn đã bị hủy",
      });

      res.json({
        success: true,
        message: "Lịch hẹn đã bị hủy thành công",
        data: toBookingResponse(cancelled),
      });
    } catch (err) {
      next(err);
    }
  },

  checkInBooking: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const actorRole = req.user?.role;
      if (!userId || !actorRole) throw new ApiError(401, "Chưa xác thực");

      const id = req.params.id as string;

      let actorId = userId;
      if (actorRole === "staff") {
        const staff = await staffRepo.findByUserId(userId);
        if (!staff) throw new ApiError(403, "Không tìm thấy hồ sơ nhân viên");
        actorId = staff.id!;
      }

      const checkedIn = await checkInBookingUseCase.execute(
        id,
        actorId,
        actorRole,
      );

      res.json({
        success: true,
        message: "Check-in thành công",
        data: toBookingResponse(checkedIn),
      });
    } catch (err) {
      next(err);
    }
  },
  completeBooking: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const actorRole = req.user?.role;
      if (!userId || !actorRole) throw new ApiError(401, "Chưa xác thực");

      const id = req.params.id as string;

      let actorId = userId;
      if (actorRole === "staff") {
        const staff = await staffRepo.findByUserId(userId);
        if (!staff) throw new ApiError(403, "Không tìm thấy hồ sơ nhân viên");
        actorId = staff.id!;
      }

      const completed = await completeBookingUseCase.execute(
        id,
        actorId,
        actorRole,
      );

      io.to(`user:${completed.customerId}`).emit("booking:updated", {
        bookingId: id,
        status: "completed",
        message: "Lịch hẹn của bạn đã hoàn thành!",
        booking: toBookingResponse(completed),
      });

      io.to(`user:${completed.customerId}`).emit("booking:completed_feedback", {
        bookingId: id,
        message:
          "Cảm ơn bạn đã sử dụng dịch vụ! Hãy để lại đánh giá cho Barber nhé.",
      });

      io.to(`staff:${completed.staffId}`).emit("booking:updated", {
        bookingId: id,
        status: "completed",
        message: "Lịch hẹn đã hoàn thành",
      });

      res.json({
        success: true,
        message: "Hoàn thành lịch hẹn thành công",
        data: toBookingResponse(completed),
      });
    } catch (err) {
      next(err);
    }
  },

  getBookingLogs: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const userId = req.user?.id;
      const actorRole = req.user?.role;

      const booking = await bookingRepo.findById(id);
      if (!booking) throw new ApiError(404, "Lịch hẹn không tồn tại");

      let isOwnerStaff = false;
      if (actorRole === "staff") {
        const staff = await staffRepo.findByUserId(userId!);
        if (staff && staff.id === booking.staffId) isOwnerStaff = true;
      }

      if (
        actorRole !== "admin" &&
        !isOwnerStaff &&
        booking.customerId !== userId
      ) {
        throw new ApiError(403, "Không có quyền xem lịch sử");
      }

      const logs = await bookingLogRepo.findByBookingId(id);
      res.json({ success: true, data: logs.map(toBookingLogResponse) });
    } catch (err) {
      next(err);
    }
  },

  generateQR: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);

      const qrUrl = await checkInByQRUseCase.generateQR(id);

      res.json({
        success: true,
        qrCode: qrUrl,
      });
    } catch (err) {
      next(err);
    }
  },
  updateBooking: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      if (!user) throw new ApiError(401, "Chưa xác thực");

      const id = req.params.id as string;
      const { staffId, startTime, status } = req.body;

      const isAdmin = user.role === "admin";

      const updated = await updateBookingUseCase.execute(id, {
        staffId,
        startTime,
        status,
      });

      res.json({
        success: true,
        message: "Cập nhật lịch hẹn thành công",
        data: toBookingResponse(updated),
      });
    } catch (err) {
      next(err);
    }
  },
  checkInByQR: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const actorRole = req.user?.role;

      if (!userId || actorRole !== "staff") {
        throw new ApiError(403, "Chỉ nhân viên mới có quyền quét QR");
      }

      const { qrData } = req.body;

      const staff = await staffRepo.findByUserId(userId);
      if (!staff)
        throw new ApiError(404, "Không tìm thấy hồ sơ Barber của bạn");

      const checkedIn = await checkInByQRUseCase.processQRScan(
        staff.id!,
        qrData,
      );

      io.to(`user:${checkedIn.customerId}`).emit("booking:updated", {
        bookingId: checkedIn.id,
        status: "in_progress",
        message: "Barber đã quét mã QR thành công. Bắt đầu thực hiện dịch vụ!",
        booking: toBookingResponse(checkedIn),
      });

      io.to(`staff:${checkedIn.staffId}`).emit("booking:updated", {
        bookingId: checkedIn.id,
        status: "in_progress",
        message: "Check-in thành công qua QR",
      });

      res.json({
        success: true,
        message: "Quét mã và Check-in thành công",
        data: toBookingResponse(checkedIn),
      });
    } catch (err) {
      next(err);
    }
  },
};
