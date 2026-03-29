import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { IServiceRepository } from "../../../application/ports/repositories/IServiceRepository";
import { IStaffRepository } from "../../../application/ports/repositories/IStaffRepository";
import { BookingModel } from "../../../infrastructure/database/models/Booking.model";
import { BookingServiceModel } from "../../../infrastructure/database/models/BookingService.model";
import dayjs from "../../../shared/configs/dayjs";

interface GetDashboardStatsDependencies {
  bookingRepo: IBookingRepository;
  serviceRepo: IServiceRepository;
  staffRepo: IStaffRepository;
}

export class GetDashboardStatsUseCase {
  constructor(private deps: GetDashboardStatsDependencies) {}

  async execute(timeRange: "today" | "week" | "month" = "today"): Promise<any> {
    const now = dayjs();
    const startDate = now
      .startOf(timeRange === "today" ? "day" : timeRange)
      .toDate();
    const endDate = now.endOf("day").toDate();

    const [
      total,
      pending,
      confirmed,
      completed,
      cancelled,
      revenue,
      topStaffData,
      popularData,
    ] = await Promise.all([
      this.deps.bookingRepo.countByPeriod(startDate, endDate),
      this.deps.bookingRepo.countByPeriod(startDate, endDate, "pending"),
      this.deps.bookingRepo.countByPeriod(startDate, endDate, "confirmed"),
      this.deps.bookingRepo.countByPeriod(startDate, endDate, "completed"),
      this.deps.bookingRepo.countByPeriod(startDate, endDate, "cancelled"),
      this.deps.bookingRepo.getRevenueByPeriod(startDate, endDate),
      this.deps.bookingRepo.getTopStaff(startDate, endDate),
      this.deps.bookingRepo.getPopularService(startDate, endDate),
    ]);

    let topBarber = null;
    if (topStaffData) {
      const staffWithUser = await this.deps.staffRepo.findByIdWithUser(
        topStaffData.staffId,
      );

      if (staffWithUser) {
        topBarber = {
          staffId: staffWithUser.id!,
          name: staffWithUser.name || "Barber " + staffWithUser.id!.slice(-4),
          totalBookings: topStaffData.count,
        };
      }
    } else {
      topBarber = {
        name: "Chưa có dữ liệu",
        totalBookings: 0,
      };
    }

    let popularService = null;
    if (popularData) {
      const service = await this.deps.serviceRepo.findById(
        popularData.serviceId,
      );
      if (service) {
        popularService = {
          serviceId: service.id!,
          name: service.name,
          count: popularData.count,
        };
      }
    } else {
      popularService = {
        name: "Chưa có dữ liệu",
        count: 0,
      };
    }

    return {
      totalBookings: total,
      pendingBookings: pending,
      confirmedBookings: confirmed,
      completedBookings: completed,
      cancelledBookings: cancelled,
      revenue,
      topBarber,
      popularService,
    };
  }
}
