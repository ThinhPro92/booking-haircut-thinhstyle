import { IStaffWorkingHourRepository } from "../../../application/ports/repositories/IStaffWorkingHourRepository";

export class DeleteStaffWorkingHourUseCase {
  constructor(private deps: { workingHourRepo: IStaffWorkingHourRepository }) {}

  async execute(staffId: string, dayOfWeek: number): Promise<void> {
    await this.deps.workingHourRepo.deleteByStaffAndDay(staffId, dayOfWeek);
  }
}
