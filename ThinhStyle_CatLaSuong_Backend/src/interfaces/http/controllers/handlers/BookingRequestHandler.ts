import { Request } from "express";
import { BookingFactory } from "../factories/BookingFactory";
import { BookingQueryHelper } from "../../../../infrastructure/repositories/helpers/BookingQueryHelper";
import { ApiError } from "../../../../shared/utils/ApiError";
import { BookingStatus } from "../../../../domain/entities/types";

export class BookingRequestHandler {
  static async handleGetAllBookings(req: Request): Promise<any> {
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

    const getAllBookingsUseCase = BookingFactory.getGetAllBookingsUseCase();
    return await getAllBookingsUseCase.execute({
      status: statuses,
      date: date as string,
      sortBy: sortBy as string,
      sortOrder: sortOrder as "asc" | "desc",
      limit: parseInt(limit as string, 10),
      skip: parseInt(skip as string, 10),
      search: search as string,
    });
  }

  static async handleGetMyBookings(req: Request): Promise<any> {
    const customerId = req.user?.id;
    if (!customerId) throw new ApiError(401, "Chưa xác thực");

    const { status, sortBy, sortOrder, limit = "10", skip = "0" } = req.query;

    const statuses = status
      ? ((Array.isArray(status) ? status : [status]) as BookingStatus[])
      : undefined;

    const getMyBookingsUseCase = BookingFactory.getGetMyBookingsUseCase();
    return await getMyBookingsUseCase.execute(customerId, {
      status: statuses,
      sortBy: sortBy as "startTime" | "createdAt" | undefined,
      sortOrder: sortOrder as "asc" | "desc" | undefined,
      limit: parseInt(limit as string, 10),
      skip: parseInt(skip as string, 10),
    });
  }

  static async handleGetStaffBookings(req: Request): Promise<any> {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, "Chưa xác thực");

    const staffRepo = BookingFactory.getStaffRepository();
    const staff = await staffRepo.findByUserId(userId);

    if (!staff) {
      throw new ApiError(403, "Tài khoản này không phải là nhân viên");
    }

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

    const getStaffBookingsUseCase = BookingFactory.getGetStaffBookingsUseCase();
    return await getStaffBookingsUseCase.execute(staff.id!, {
      status: statuses,
      date: queryDate,
      sortBy: sortBy as any,
      sortOrder: sortOrder as any,
      limit: parseInt(limit as string, 10),
      skip: parseInt(skip as string, 10),
    });
  }

  static async handleCheckInByQR(req: Request): Promise<any> {
    const userId = req.user?.id;
    const actorRole = req.user?.role;

    if (!userId || actorRole !== "staff") {
      throw new ApiError(403, "Chỉ nhân viên mới có quyền quét QR");
    }

    const { qrData } = req.body;

    const staffRepo = BookingFactory.getStaffRepository();
    const staff = await staffRepo.findByUserId(userId);
    if (!staff) throw new ApiError(404, "Không tìm thấy hồ sơ Barber của bạn");

    const checkInByQRUseCase = BookingFactory.getCheckInByQRUseCase();
    return await checkInByQRUseCase.processQRScan(staff.id!, qrData);
  }

  static async handleGetBookingServices(bookingId: string): Promise<any> {
    const bookingServiceRepo = BookingFactory.getBookingServiceRepository();
    const serviceRepo = BookingFactory.getServiceRepository();
    const serviceLinks = await bookingServiceRepo.findByBookingId(bookingId);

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

    return services.filter((s) => s !== null) as Array<{
      id: string;
      name: string;
      price: number;
    }>;
  }
}
