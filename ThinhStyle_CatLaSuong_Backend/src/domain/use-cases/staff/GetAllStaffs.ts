import { IStaffRepository } from "../../../application/ports/repositories/IStaffRepository";
import { StaffModel } from "../../../infrastructure/database/models/Staff.model";

export class GetAllStaffsUseCase {
  constructor(private staffRepo: IStaffRepository) {}

  async execute() {
    const staffs = await StaffModel.find({ is_active: true, is_bookable: true })
      .populate("user_id", "name avatar")
      .lean()
      .exec();

    return staffs.map((s: any) => ({
      id: s._id.toString(),
      userId: s.user_id._id.toString(),
      name: s.user_id.name,
      avatar: s.user_id.avatar,
      role: s.role,
      isBookable: s.is_bookable,
      isActive: s.is_active,
    }));
  }
}
