import { IStaffServiceRepository } from "../../../application/ports/repositories/IStaffServiceRepository";
import { ApiError } from "../../../shared/utils/ApiError";

export class RemoveServiceFromStaffUseCase {
  constructor(private staffServiceRepo: IStaffServiceRepository) {}

  async execute(
    staffId: string,
    serviceId: string,
  ): Promise<{ message: string }> {
    const exists = await this.staffServiceRepo.exists(staffId, serviceId);
    if (!exists) {
      throw new ApiError(
        404,
        "Mối liên kết giữa nhân viên và dịch vụ này không tồn tại",
      );
    }

    await this.staffServiceRepo.delete(staffId, serviceId);

    return { message: "Đã hủy gán dịch vụ cho nhân viên thành công" };
  }
}
