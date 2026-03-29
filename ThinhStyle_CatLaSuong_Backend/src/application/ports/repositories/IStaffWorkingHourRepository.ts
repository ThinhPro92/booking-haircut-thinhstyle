import { StaffWorkingHourProps } from "../../../domain/entities/types";

export interface IStaffWorkingHourRepository {
  findByStaffIdAndDay(
    staffId: string,
    dayOfWeek: number,
  ): Promise<StaffWorkingHourProps | null>;
  create(hour: StaffWorkingHourProps): Promise<StaffWorkingHourProps>;
  deleteByStaffAndDay(staffId: string, dayOfWeek: number): Promise<void>;
  findByStaffId(staffId: string): Promise<StaffWorkingHourProps[]>;
}
