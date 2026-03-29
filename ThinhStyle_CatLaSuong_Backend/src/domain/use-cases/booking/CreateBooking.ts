import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { IServiceRepository } from "../../../application/ports/repositories/IServiceRepository";
import { IStaffRepository } from "../../../application/ports/repositories/IStaffRepository";
import { IServicePhaseRepository } from "../../../application/ports/repositories/IServicePhaseRepository";
import { IBookingServiceRepository } from "../../../application/ports/repositories/IBookingServiceRepository";
import { IBookingPhaseRepository } from "../../../application/ports/repositories/IBookingPhaseRepository";
import { createBooking } from "../../../domain/entities/Booking";
import dayjs from "../../../shared/configs/dayjs";
import { v4 as uuidv4 } from "uuid";
import { BookingPhaseProps, BookingProps } from "../../entities/types";
import { ApiError } from "../../../shared/utils/ApiError";
import { IStaffWorkingHourRepository } from "../../../application/ports/repositories/IStaffWorkingHourRepository";
import { IBookingLogRepository } from "../../../application/ports/repositories/IBookingLogRepository";
import { createBookingLog } from "../../entities/BookingLog";

interface CreateBookingDependencies {
  bookingRepo: IBookingRepository;
  serviceRepo: IServiceRepository;
  staffRepo: IStaffRepository;
  servicePhaseRepo: IServicePhaseRepository;
  bookingServiceRepo: IBookingServiceRepository;
  bookingPhaseRepo: IBookingPhaseRepository;
  staffWorkingHourRepo: IStaffWorkingHourRepository;
  bookingLogRepo: IBookingLogRepository;
}

const BOOKING_BUFFER_MINUTES = 15;
const MAX_BOOKING_DAYS_AHEAD = 7;

export class CreateBookingUseCase {
  constructor(private deps: CreateBookingDependencies) {}

  private validateBookingTime(startTimeVn: dayjs.Dayjs): void {
    const now = dayjs();

    if (startTimeVn.isBefore(now.add(BOOKING_BUFFER_MINUTES, "minute"))) {
      throw new ApiError(
        400,
        `Thời gian đặt lịch phải cách hiện tại ít nhất ${BOOKING_BUFFER_MINUTES} phút`,
      );
    }

    const maxAllowed = now.add(MAX_BOOKING_DAYS_AHEAD, "day").endOf("day");
    if (startTimeVn.isAfter(maxAllowed)) {
      throw new ApiError(
        400,
        `Chỉ có thể đặt lịch trong vòng ${MAX_BOOKING_DAYS_AHEAD} ngày tới`,
      );
    }
  }

  async execute(
    customerId: string,
    staffId: string,
    serviceIds: string[],
    startTime: Date | string,
    isAdmin: boolean = false,
  ): Promise<BookingProps> {
    const isActive = await this.deps.bookingRepo.isCustomerActive(customerId);
    if (!isActive) {
      throw new ApiError(
        403,
        "Tài khoản của bạn đã bị tạm khóa do vi phạm chính sách hủy lịch quá 3 lần. Vui lòng liên hệ hotline để được hỗ trợ.",
      );
    }
    const activeBooking =
      await this.deps.bookingRepo.findActiveByCustomerId(customerId);
    if (activeBooking) {
      throw new ApiError(
        400,
        "Bạn đang có một lịch hẹn chưa hoàn thành. Vui lòng hoàn thành hoặc hủy lịch cũ trước khi đặt lịch mới.",
      );
    }
    const bookingStartVn = dayjs(startTime).tz("Asia/Ho_Chi_Minh");
    this.validateBookingTime(bookingStartVn);
    if (!isAdmin) {
      this.validateBookingTime(bookingStartVn);

      const activeBooking =
        await this.deps.bookingRepo.findActiveByCustomerId(customerId);
      if (activeBooking)
        throw new ApiError(400, "Khách hàng đang có lịch hẹn chưa hoàn thành");
    }
    const staff = await this.deps.staffRepo.findById(staffId);
    if (!staff || !staff.isBookable || !staff.isActive) {
      throw new ApiError(400, "Nhân viên không khả dụng");
    }

    const services = await Promise.all(
      serviceIds.map(async (id) => {
        const s = await this.deps.serviceRepo.findById(id);
        if (!s || !s.isActive)
          throw new ApiError(400, `Dịch vụ không khả dụng`);
        return s;
      }),
    );

    const barberDuration = services.reduce(
      (sum, s) => sum + s.barberDuration,
      0,
    );
    const totalDuration = services.reduce((sum, s) => sum + s.totalDuration, 0);

    const bookingBarberEndVn = bookingStartVn.add(barberDuration, "minute");
    const bookingTotalEndVn = bookingStartVn.add(totalDuration, "minute");

    const workingHour =
      await this.deps.staffWorkingHourRepo.findByStaffIdAndDay(
        staffId,
        bookingStartVn.day(),
      );

    if (!workingHour || workingHour.isDayOff) {
      throw new ApiError(400, "Nhân viên không làm việc vào ngày này");
    }

    const dateStr = bookingStartVn.format("YYYY-MM-DD");
    const workStart = dayjs.tz(
      `${dateStr} ${workingHour.startTime}`,
      "Asia/Ho_Chi_Minh",
    );
    const workEnd = dayjs.tz(
      `${dateStr} ${workingHour.endTime}`,
      "Asia/Ho_Chi_Minh",
    );

    if (
      bookingStartVn.isBefore(workStart) ||
      bookingBarberEndVn.isAfter(workEnd)
    ) {
      throw new ApiError(
        400,
        `Giờ làm việc của nhân viên: ${workingHour.startTime} - ${workingHour.endTime}. Lịch của bạn kết thúc lúc: ${bookingBarberEndVn.format("HH:mm")}`,
      );
    }

    const hasOverlap = await this.deps.bookingRepo.hasOverlap(
      staffId,
      bookingStartVn.toDate(),
      bookingBarberEndVn.toDate(),
    );
    if (hasOverlap) throw new ApiError(409, "Thợ đã có lịch vào khung giờ này");

    const bookingCode = `BK${dayjs().format("YYMMDD")}${uuidv4().slice(0, 4).toUpperCase()}`;
    const bookingData = createBooking({
      bookingCode,
      staffId,
      customerId,
      startTime: bookingStartVn.toDate(),
      barberEndTime: bookingBarberEndVn.toDate(),
      totalEndTime: bookingTotalEndVn.toDate(),
      status: "pending",
      violationApplied: 0,
      note: null,
    });

    const createdBooking = await this.deps.bookingRepo.create(bookingData);

    await this.deps.bookingServiceRepo.createMany(
      createdBooking.id!,
      serviceIds,
    );

    const phases: Omit<BookingPhaseProps, "id">[] = [];
    let phaseCurrentTime = bookingStartVn;

    for (const service of services) {
      const servicePhases = await this.deps.servicePhaseRepo.findByServiceId(
        service.id!,
      );

      if (servicePhases.length > 0) {
        for (const phase of servicePhases) {
          const phaseEnd = phaseCurrentTime.add(phase.duration, "minute");
          phases.push({
            bookingId: createdBooking.id!,
            servicePhaseId: phase.id!,
            startTime: phaseCurrentTime.toDate(),
            endTime: phaseEnd.toDate(),
            assignedStaffId: phase.requireBarber ? staffId : undefined,
          });
          phaseCurrentTime = phaseEnd;
        }
      } else {
        const phaseEnd = phaseCurrentTime.add(service.barberDuration, "minute");
        phases.push({
          bookingId: createdBooking.id!,
          servicePhaseId: service.id!,
          startTime: phaseCurrentTime.toDate(),
          endTime: phaseEnd.toDate(),
          assignedStaffId: staffId,
        });
        phaseCurrentTime = phaseEnd;
      }
    }

    await this.deps.bookingPhaseRepo.createMany(phases);

    // Ghi Log
    try {
      await this.deps.bookingLogRepo.create(
        createBookingLog({
          bookingId: createdBooking.id!,
          action: "create",
          note: `Đặt lịch mới thành công. Mã: ${bookingCode}`,
          createdBy: customerId,
        }),
      );
    } catch (e) {
      console.error("Log error", e);
    }

    return createdBooking;
  }
}
