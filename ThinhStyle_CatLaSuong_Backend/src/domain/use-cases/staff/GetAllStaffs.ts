import { IStaffRepository } from "../../../application/ports/repositories/IStaffRepository";
import { StaffModel } from "../../../infrastructure/database/models/Staff.model";

export class GetAllStaffsUseCase {
  constructor(private staffRepo: IStaffRepository) {}

  async execute() {
    const staffs = await this.staffRepo.findAll();

    return staffs
      .filter((s) => s.isActive && s.isBookable)
      .map((s) => ({
        id: s.id,
        userId: s.userId,
        name: (s as any).name,
        avatar: (s as any).avatar,
        role: s.role,
        isBookable: s.isBookable,
        isActive: s.isActive,
      }));
  }
}
