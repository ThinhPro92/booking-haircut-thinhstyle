import { ApiError } from "../../../../shared/utils/ApiError";
import { ServiceProps } from "../../../entities/types";
import { IServiceRepository } from "../../../../application/ports/repositories/IServiceRepository";

interface ToggleServiceActiveDependencies {
  serviceRepo: IServiceRepository;
}

export class ToggleServiceActiveUseCase {
  constructor(private deps: ToggleServiceActiveDependencies) {}

  async execute(id: string, isActive: boolean): Promise<ServiceProps> {
    const service = await this.deps.serviceRepo.findById(id);
    if (!service) throw new ApiError(404, "Dịch vụ không tồn tại");

    const updatedProps = {
      ...service,
      isActive,
      updatedAt: new Date(),
    };

    return this.deps.serviceRepo.update(updatedProps);
  }
}
