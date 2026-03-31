import { Request, Response, NextFunction } from "express";
import { ApiError } from "../../../shared/utils/ApiError";
import { BookingFactory } from "./factories/BookingFactory";
import { BookingPresenter } from "./presenters/BookingPresenter";
import { BookingEventService } from "./services/BookingEventService";
import { BookingAuthHelper } from "./helpers/BookingAuthHelper";
import { BookingRequestHandler } from "./handlers/BookingRequestHandler";
export const bookingController = {
  createBooking: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      if (!user || !user.id)
        throw new ApiError(401, "Chưa xác thực người dùng");

      const { customerId, staffId, serviceIds, startTime } = req.body;

      const isAdmin = user.role === "admin";
      const targetCustomerId = isAdmin ? customerId || user.id : user.id;
      const createBookingUseCase = BookingFactory.getCreateBookingUseCase();
      const booking = await createBookingUseCase.execute(
        targetCustomerId,
        staffId,
        serviceIds,
        startTime,
        isAdmin,
      );

      let qrCodeBase64 = "";
      try {
        const checkInByQRUseCase = BookingFactory.getCheckInByQRUseCase();
        qrCodeBase64 = await checkInByQRUseCase.generateQR(booking.id!);
      } catch (qrErr) {
        console.error("QR Generation failed but booking was created", qrErr);
      }

      res
        .status(201)
        .json(
          BookingPresenter.formatCreateBookingResponse(booking, qrCodeBase64),
        );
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
      const getAvailableSlotsUseCase =
        BookingFactory.getGetAvailableSlotsUseCase();
      const slots = await getAvailableSlotsUseCase.execute(
        staffId as string,
        (serviceIds as string).split(","),
        date as string,
      );

      res.json(BookingPresenter.formatAvailableSlotsResponse(slots));
    } catch (err) {
      next(err);
    }
  },

  getAllBookings: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await BookingRequestHandler.handleGetAllBookings(req);
      res.json(
        BookingPresenter.formatBookingWithPaginationResponse(
          result.bookings,
          result.total,
          (req.query.skip as unknown as number) || 0,
        ),
      );
    } catch (err) {
      next(err);
    }
  },

  getMyBookings: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookingsResult =
        await BookingRequestHandler.handleGetMyBookings(req);
      res.json(
        BookingPresenter.formatBookingWithPaginationResponse(
          bookingsResult.bookings,
          bookingsResult.total,
          (req.query.skip as unknown as number) || 0,
        ),
      );
    } catch (err) {
      next(err);
    }
  },

  getBookingById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const bookingRepo = BookingFactory.getBookingRepository();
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
        data: BookingPresenter.formatBookingResponse(booking),
      });
    } catch (err) {
      next(err);
    }
  },

  getStaffBookings: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await BookingRequestHandler.handleGetStaffBookings(req);
      res.json(
        BookingPresenter.formatBookingWithPaginationResponse(
          result.bookings,
          result.total,
          (req.query.skip as unknown as number) || 0,
        ),
      );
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

      const actorId = await BookingAuthHelper.getActorId(userId, actorRole);

      const confirmBookingUseCase = BookingFactory.getConfirmBookingUseCase();
      const confirmed = await confirmBookingUseCase.execute(
        id,
        actorId,
        actorRole,
      );

      BookingEventService.emitBookingConfirmed(confirmed);

      res.json(
        BookingPresenter.formatSuccessMessage(
          "Lịch hẹn đã được xác nhận",
          confirmed,
        ),
      );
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
      const services = await BookingRequestHandler.handleGetBookingServices(id);
      res.json(BookingPresenter.formatBookingServiceResponse(services));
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

      const actorId = await BookingAuthHelper.getActorId(userId, actorRole);

      const cancelBookingUseCase = BookingFactory.getCancelBookingUseCase();
      const cancelled = await cancelBookingUseCase.execute(
        id,
        actorId,
        actorRole,
        reason,
      );

      BookingEventService.emitBookingCancelled(cancelled, reason);

      res.json(
        BookingPresenter.formatSuccessMessage(
          "Lịch hẹn đã bị hủy thành công",
          cancelled,
        ),
      );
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

      const actorId = await BookingAuthHelper.getActorId(userId, actorRole);

      const checkInBookingUseCase = BookingFactory.getCheckInBookingUseCase();
      const checkedIn = await checkInBookingUseCase.execute(
        id,
        actorId,
        actorRole,
      );

      res.json(
        BookingPresenter.formatSuccessMessage("Check-in thành công", checkedIn),
      );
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

      const actorId = await BookingAuthHelper.getActorId(userId, actorRole);

      const completeBookingUseCase = BookingFactory.getCompleteBookingUseCase();
      const completed = await completeBookingUseCase.execute(
        id,
        actorId,
        actorRole,
      );

      BookingEventService.emitBookingCompleted(completed);

      res.json(
        BookingPresenter.formatSuccessMessage(
          "Hoàn thành lịch hẹn thành công",
          completed,
        ),
      );
    } catch (err) {
      next(err);
    }
  },

  getBookingLogs: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const userId = req.user?.id;
      const actorRole = req.user?.role;

      const bookingRepo = BookingFactory.getBookingRepository();
      const booking = await bookingRepo.findById(id);
      if (!booking) throw new ApiError(404, "Lịch hẹn không tồn tại");

      const canView = await BookingAuthHelper.canViewBookingLog(
        booking.customerId,
        booking.staffId,
        userId!,
        actorRole!,
      );

      if (!canView) {
        throw new ApiError(403, "Không có quyền xem lịch sử");
      }

      const bookingLogRepo = BookingFactory.getBookingLogRepository();
      const logs = await bookingLogRepo.findByBookingId(id);
      res.json(BookingPresenter.formatBookingLogsWithResponse(logs));
    } catch (err) {
      next(err);
    }
  },

  generateQR: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);

      const checkInByQRUseCase = BookingFactory.getCheckInByQRUseCase();
      const qrUrl = await checkInByQRUseCase.generateQR(id);

      res.json(BookingPresenter.formatQRCodeResponse(qrUrl));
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

      const updateBookingUseCase = BookingFactory.getUpdateBookingUseCase();
      const updated = await updateBookingUseCase.execute(id, {
        staffId,
        startTime,
        status,
      });

      res.json(
        BookingPresenter.formatSuccessMessage(
          "Cập nhật lịch hẹn thành công",
          updated,
        ),
      );
    } catch (err) {
      next(err);
    }
  },

  checkInByQR: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const checkedIn = await BookingRequestHandler.handleCheckInByQR(req);
      BookingEventService.emitCheckInByQR(checkedIn);
      res.json(
        BookingPresenter.formatSuccessMessage(
          "Quét mã và Check-in thành công",
          checkedIn,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
};
