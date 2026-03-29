import { IStaffWorkingHourRepository } from "../../../application/ports/repositories/IStaffWorkingHourRepository";
import { StaffWorkingHourProps } from "../../entities/types";

export class GetStaffWorkingHoursUseCase {
  constructor(private deps: { workingHourRepo: IStaffWorkingHourRepository }) {}

  async execute(staffId: string): Promise<StaffWorkingHourProps[]> {
    const days = [0, 1, 2, 3, 4, 5, 6];

    const results = await Promise.all(
      days.map((day) =>
        this.deps.workingHourRepo.findByStaffIdAndDay(staffId, day),
      ),
    );

    return results.filter((h): h is StaffWorkingHourProps => h !== null);
  }
}
