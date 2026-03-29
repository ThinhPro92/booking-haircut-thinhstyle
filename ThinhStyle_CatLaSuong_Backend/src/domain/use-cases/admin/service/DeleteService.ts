import { IServiceRepository } from "../../../../application/ports/repositories/IServiceRepository";
import { ApiError } from "../../../../shared/utils/ApiError";

export class DeleteServiceUseCase {
  constructor(private serviceRepo: IServiceRepository) {}

  async execute(id: string): Promise<void> {
    const service = await this.serviceRepo.findById(id);
    if (!service) throw new ApiError(404, "Dịch vụ không tồn tại");

    await this.serviceRepo.deleteSoft(id);
  }
}
