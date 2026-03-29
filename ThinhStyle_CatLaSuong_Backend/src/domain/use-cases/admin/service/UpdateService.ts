import { IServiceRepository } from "../../../../application/ports/repositories/IServiceRepository";
import { ApiError } from "../../../../shared/utils/ApiError";
import { ServiceProps } from "../../../entities/types";

interface UpdateServiceUseCaseDependencies {
  serviceRepo: IServiceRepository;
}

export class UpdateServiceUseCase {
  constructor(private deps: UpdateServiceUseCaseDependencies) {}

  async execute(
    id: string,
    updates: Partial<
      Pick<ServiceProps, "name" | "price" | "totalDuration" | "barberDuration">
    >,
  ): Promise<ServiceProps> {
    const service = await this.deps.serviceRepo.findById(id);
    if (!service) throw new ApiError(404, "Dịch vụ không tồn tại");

    const updatedProps = {
      ...service,
      ...updates,
      updatedAt: new Date(),
    };
    if (updatedProps.totalDuration < updatedProps.barberDuration) {
      throw new ApiError(
        400,
        "Tổng thời gian không thể nhỏ hơn thời gian thợ làm",
      );
    }
    return this.deps.serviceRepo.update(updatedProps);
  }
}
