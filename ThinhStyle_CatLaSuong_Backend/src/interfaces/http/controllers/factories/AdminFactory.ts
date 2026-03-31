import { BookingRepository } from "../../../../infrastructure/repositories/BookingRepository";
import { ServiceRepository } from "../../../../infrastructure/repositories/ServiceRepository";
import { StaffRepository } from "../../../../infrastructure/repositories/StaffRepository";
import { StaffWorkingHourRepository } from "../../../../infrastructure/repositories/StaffWorkingHourRepository";
import { UserRepository } from "../../../../infrastructure/repositories/UserRepository";
import { ViolationLogRepository } from "../../../../infrastructure/repositories/ViolationLogRepository";
import { GetDashboardStatsUseCase } from "../../../../domain/use-cases/admin/GetDashboardStats";
import { CreateStaffWorkingHourUseCase } from "../../../../domain/use-cases/admin/CreateStaffWorkingHour";
import { GetStaffWorkingHoursUseCase } from "../../../../domain/use-cases/admin/GetStaffWorkingHours";
import { GetAdvancedDashboardStatsUseCase } from "../../../../domain/use-cases/admin/GetAdvancedDashboardStats";
import { GetChartDataUseCase } from "../../../../domain/use-cases/admin/GetChartData";
import { GetViolationDetailsUseCase } from "../../../../domain/use-cases/admin/GetViolationDetails";
import { BlacklistCustomerUseCase } from "../../../../domain/use-cases/admin/BlacklistCustomer";
import { RegisterStaffUseCase } from "../../../../domain/use-cases/auth/RegisterStaff";

export class AdminFactory {
  private static readonly bookingRepo = new BookingRepository();
  private static readonly serviceRepo = new ServiceRepository();
  private static readonly staffRepo = new StaffRepository();
  private static readonly workingHourRepo = new StaffWorkingHourRepository();
  private static readonly userRepo = new UserRepository();
  private static readonly violationLogRepo = new ViolationLogRepository();

  static getGetDashboardStatsUseCase(): GetDashboardStatsUseCase {
    return new GetDashboardStatsUseCase({
      bookingRepo: this.bookingRepo,
      serviceRepo: this.serviceRepo,
      staffRepo: this.staffRepo,
    });
  }

  static getCreateStaffWorkingHourUseCase(): CreateStaffWorkingHourUseCase {
    return new CreateStaffWorkingHourUseCase({
      workingHourRepo: this.workingHourRepo,
      staffRepo: this.staffRepo,
    });
  }

  static getGetStaffWorkingHoursUseCase(): GetStaffWorkingHoursUseCase {
    return new GetStaffWorkingHoursUseCase({
      workingHourRepo: this.workingHourRepo,
    });
  }

  static getGetAdvancedDashboardStatsUseCase(): GetAdvancedDashboardStatsUseCase {
    return new GetAdvancedDashboardStatsUseCase({
      bookingRepo: this.bookingRepo,
    });
  }

  static getGetChartDataUseCase(): GetChartDataUseCase {
    return new GetChartDataUseCase({
      bookingRepo: this.bookingRepo,
    });
  }

  static getGetViolationDetailsUseCase(): GetViolationDetailsUseCase {
    return new GetViolationDetailsUseCase({
      userRepo: this.userRepo,
      violationLogRepo: this.violationLogRepo,
    });
  }

  static getBlacklistCustomerUseCase(): BlacklistCustomerUseCase {
    return new BlacklistCustomerUseCase({
      userRepo: this.userRepo,
    });
  }

  static getRegisterStaffUseCase(): RegisterStaffUseCase {
    return new RegisterStaffUseCase({
      userRepository: this.userRepo,
      staffRepository: this.staffRepo,
    });
  }

  static getBookingRepository(): BookingRepository {
    return this.bookingRepo;
  }

  static getStaffRepository(): StaffRepository {
    return this.staffRepo;
  }

  static getUserRepository(): UserRepository {
    return this.userRepo;
  }

  static getViolationLogRepository(): ViolationLogRepository {
    return this.violationLogRepo;
  }
}
