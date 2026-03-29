import { IStaffWorkingHourRepository } from "../../../application/ports/repositories/IStaffWorkingHourRepository";
import { IStaffRepository } from "../../../application/ports/repositories/IStaffRepository";
import { createStaffWorkingHour } from "../../../domain/entities/StaffWorkingHour";
import { StaffWorkingHourProps } from "../../entities/types";
import { ApiError } from "../../../shared/utils/ApiError";

interface CreateStaffWorkingHourDependencies {
  workingHourRepo: IStaffWorkingHourRepository;
  staffRepo: IStaffRepository;
}

export class CreateStaffWorkingHourUseCase {
  constructor(private deps: CreateStaffWorkingHourDependencies) {}

  async execute(
    adminId: string,
    staffId: string,
    daysOfWeek: number | number[],
    startTime: string,
    endTime: string,
    isDayOff: boolean = false,
  ): Promise<StaffWorkingHourProps[]> {
    const staff = await this.deps.staffRepo.findById(staffId);
    if (!staff) throw new ApiError(404, "Nhân viên không tồn tại");

    const days = Array.isArray(daysOfWeek) ? daysOfWeek : [daysOfWeek];

    const timeRegex = /^\d{2}:\d{2}$/;
    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      throw new ApiError(400, "Định dạng giờ không hợp lệ (HH:mm)");
    }

    const results: StaffWorkingHourProps[] = [];

    for (const day of days) {
      const existing = await this.deps.workingHourRepo.findByStaffIdAndDay(
        staffId,
        day,
      );

      if (existing) continue;

      const hourData = createStaffWorkingHour({
        staffId,
        dayOfWeek: day,
        startTime,
        endTime,
        isDayOff,
      });

      const created = await this.deps.workingHourRepo.create(hourData);
      results.push(created);
    }

    if (results.length === 0 && days.length > 0) {
      throw new ApiError(409, "Khung giờ cho các ngày đã chọn đều đã tồn tại");
    }

    return results;
  }
}
