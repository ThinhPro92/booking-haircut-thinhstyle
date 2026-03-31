import { BookingRepository } from "../../../../infrastructure/repositories/BookingRepository";
import { ServiceRepository } from "../../../../infrastructure/repositories/ServiceRepository";
import { StaffRepository } from "../../../../infrastructure/repositories/StaffRepository";
import { BookingServiceRepository } from "../../../../infrastructure/repositories/BookingServiceRepository";
import { BookingPhaseRepository } from "../../../../infrastructure/repositories/BookingPhaseRepository";
import { ServicePhaseRepository } from "../../../../infrastructure/repositories/ServicePhaseRepository";
import { StaffWorkingHourRepository } from "../../../../infrastructure/repositories/StaffWorkingHourRepository";
import { BookingLogRepository } from "../../../../infrastructure/repositories/BookingLogRepository";
import { CreateBookingUseCase } from "../../../../domain/use-cases/booking/CreateBooking";
import { GetMyBookingsUseCase } from "../../../../domain/use-cases/booking/GetMyBookings";
import { GetStaffBookingsUseCase } from "../../../../domain/use-cases/booking/GetStaffBookings";
import { GetAvailableSlotsUseCase } from "../../../../domain/use-cases/booking/GetAvailableSlots";
import { GetAllBookingsUseCase } from "../../../../domain/use-cases/booking/GetAllBookings";
import { ConfirmBookingUseCase } from "../../../../domain/use-cases/booking/ConfirmBooking";
import { CancelBookingUseCase } from "../../../../domain/use-cases/booking/CancelBooking";
import { CheckInBookingUseCase } from "../../../../domain/use-cases/booking/CheckInBooking";
import { CompleteBookingUseCase } from "../../../../domain/use-cases/booking/CompleteBooking";
import { CheckInByQRUseCase } from "../../../../domain/use-cases/booking/CheckInByQR";
import { UpdateBookingUseCase } from "../../../../domain/use-cases/booking/UpdateBooking";

export class BookingFactory {
  private static readonly bookingRepo = new BookingRepository();
  private static readonly bookingLogRepo = new BookingLogRepository();
  private static readonly bookingServiceRepo = new BookingServiceRepository();
  private static readonly bookingPhaseRepo = new BookingPhaseRepository();
  private static readonly servicePhaseRepo = new ServicePhaseRepository();
  private static readonly serviceRepo = new ServiceRepository();
  private static readonly staffRepo = new StaffRepository();
  private static readonly staffWorkingHourRepo =
    new StaffWorkingHourRepository();

  static getCreateBookingUseCase(): CreateBookingUseCase {
    return new CreateBookingUseCase({
      bookingRepo: this.bookingRepo,
      serviceRepo: this.serviceRepo,
      staffRepo: this.staffRepo,
      servicePhaseRepo: this.servicePhaseRepo,
      bookingServiceRepo: this.bookingServiceRepo,
      bookingPhaseRepo: this.bookingPhaseRepo,
      staffWorkingHourRepo: this.staffWorkingHourRepo,
      bookingLogRepo: this.bookingLogRepo,
    });
  }

  static getGetMyBookingsUseCase(): GetMyBookingsUseCase {
    return new GetMyBookingsUseCase({ bookingRepo: this.bookingRepo });
  }

  static getGetStaffBookingsUseCase(): GetStaffBookingsUseCase {
    return new GetStaffBookingsUseCase({ bookingRepo: this.bookingRepo });
  }

  static getGetAvailableSlotsUseCase(): GetAvailableSlotsUseCase {
    return new GetAvailableSlotsUseCase(
      this.bookingRepo,
      this.staffWorkingHourRepo,
      this.serviceRepo,
    );
  }

  static getGetAllBookingsUseCase(): GetAllBookingsUseCase {
    return new GetAllBookingsUseCase(this.bookingRepo);
  }

  static getConfirmBookingUseCase(): ConfirmBookingUseCase {
    return new ConfirmBookingUseCase({
      bookingRepo: this.bookingRepo,
      bookingLogRepo: this.bookingLogRepo,
    });
  }

  static getCancelBookingUseCase(): CancelBookingUseCase {
    return new CancelBookingUseCase({
      bookingRepo: this.bookingRepo,
      bookingLogRepo: this.bookingLogRepo,
    });
  }

  static getCheckInBookingUseCase(): CheckInBookingUseCase {
    return new CheckInBookingUseCase({
      bookingRepo: this.bookingRepo,
      bookingLogRepo: this.bookingLogRepo,
    });
  }

  static getCompleteBookingUseCase(): CompleteBookingUseCase {
    return new CompleteBookingUseCase({
      bookingRepo: this.bookingRepo,
      bookingServiceRepo: this.bookingServiceRepo,
      serviceRepo: this.serviceRepo,
      bookingLogRepo: this.bookingLogRepo,
    });
  }

  static getCheckInByQRUseCase(): CheckInByQRUseCase {
    return new CheckInByQRUseCase({
      bookingRepo: this.bookingRepo,
      bookingLogRepo: this.bookingLogRepo,
    });
  }

  static getUpdateBookingUseCase(): UpdateBookingUseCase {
    return new UpdateBookingUseCase(this.bookingRepo);
  }

  // Repository access
  static getBookingRepository(): BookingRepository {
    return this.bookingRepo;
  }

  static getStaffRepository(): StaffRepository {
    return this.staffRepo;
  }

  static getServiceRepository(): ServiceRepository {
    return this.serviceRepo;
  }

  static getBookingServiceRepository(): BookingServiceRepository {
    return this.bookingServiceRepo;
  }

  static getBookingLogRepository(): BookingLogRepository {
    return this.bookingLogRepo;
  }
}
