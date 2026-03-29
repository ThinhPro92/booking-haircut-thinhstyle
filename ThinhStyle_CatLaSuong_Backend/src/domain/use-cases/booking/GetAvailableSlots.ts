import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { IStaffWorkingHourRepository } from "../../../application/ports/repositories/IStaffWorkingHourRepository";
import { IServiceRepository } from "../../../application/ports/repositories/IServiceRepository";
import dayjs from "../../../shared/configs/dayjs";

export class GetAvailableSlotsUseCase {
  constructor(
    private bookingRepo: IBookingRepository,
    private workingHourRepo: IStaffWorkingHourRepository,
    private serviceRepo: IServiceRepository,
  ) {}

  async execute(staffId: string, serviceIds: string[], date: string) {
    const slotStep = 30;
    const targetDate = dayjs(date).tz("Asia/Ho_Chi_Minh").startOf("day");

    const services = await Promise.all(
      serviceIds.map((id) => this.serviceRepo.findById(id)),
    );
    const totalBarberDuration = services.reduce(
      (sum, s) => sum + (s?.barberDuration || 0),
      0,
    );

    const workHour = await this.workingHourRepo.findByStaffIdAndDay(
      staffId,
      targetDate.day(),
    );
    if (!workHour || workHour.isDayOff) return [];

    const existingBookings = await this.bookingRepo.findByStaffId(staffId, {
      date: targetDate.toDate(),
      status: ["pending", "confirmed", "in_progress"],
    });

    const slots = [];
    const workStart = targetDate
      .hour(parseInt(workHour.startTime.split(":")[0]))
      .minute(parseInt(workHour.startTime.split(":")[1]));
    const workEnd = targetDate
      .hour(parseInt(workHour.endTime.split(":")[0]))
      .minute(parseInt(workHour.endTime.split(":")[1]));

    let currentSlot = workStart;

    while (
      currentSlot.add(totalBarberDuration, "minute").isBefore(workEnd) ||
      currentSlot.add(totalBarberDuration, "minute").isSame(workEnd)
    ) {
      const slotStart = currentSlot;
      const slotBarberEnd = currentSlot.add(totalBarberDuration, "minute");

      const isOverlapped = existingBookings.some((b) => {
        const bStart = dayjs(b.startTime);
        const bBarberEnd = dayjs(b.barberEndTime);
        return slotStart.isBefore(bBarberEnd) && slotBarberEnd.isAfter(bStart);
      });

      const isPast = currentSlot.isBefore(dayjs().add(15, "minute"));

      slots.push({
        time: currentSlot.format("HH:mm"),
        dateTime: currentSlot.toISOString(),
        available: !isOverlapped && !isPast,
      });

      currentSlot = currentSlot.add(slotStep, "minute");
    }

    return slots;
  }
}
