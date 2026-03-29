import { IStaffServiceRepository } from "../../../application/ports/repositories/IStaffServiceRepository";
import { IServiceRepository } from "../../../application/ports/repositories/IServiceRepository";
import { IStaffRepository } from "../../../application/ports/repositories/IStaffRepository";
import { createStaffService } from "../../../domain/entities/StaffService";
import { StaffServiceProps } from "../../entities/types";
import { ApiError } from "../../../shared/utils/ApiError";

interface AssignServiceToStaffDependencies {
  staffServiceRepo: IStaffServiceRepository;
  serviceRepo: IServiceRepository;
  staffRepo: IStaffRepository;
}

export class AssignServiceToStaffUseCase {
  constructor(private deps: AssignServiceToStaffDependencies) {}

  async execute(
    staffId: string,
    serviceId: string,
  ): Promise<StaffServiceProps> {
    const staff = await this.deps.staffRepo.findById(staffId);
    if (!staff) throw new ApiError(404, "Nhân viên không tồn tại");
    if (!staff.isActive)
      throw new ApiError(400, "Nhân viên đang không hoạt động");

    const service = await this.deps.serviceRepo.findById(serviceId);
    if (!service) throw new ApiError(404, "Dịch vụ không tồn tại");
    if (!service.isActive) throw new ApiError(400, "Dịch vụ đang ẩn");

    const data = createStaffService({
      staffId,
      serviceId,
    });

    return this.deps.staffServiceRepo.create(data);
  }
}
