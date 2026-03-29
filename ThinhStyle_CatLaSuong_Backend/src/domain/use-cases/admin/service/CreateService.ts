import { IServiceCategoryRepository } from "../../../../application/ports/repositories/IServiceCategoryRepository";
import { IServiceRepository } from "../../../../application/ports/repositories/IServiceRepository";
import { ApiError } from "../../../../shared/utils/ApiError";
import { createService } from "../../../entities/Service";
import { ServiceProps } from "../../../entities/types";

interface CreateServiceUseCaseDependencies {
  serviceRepo: IServiceRepository;
  categoryRepo: IServiceCategoryRepository;
}

export class CreateServiceUseCase {
  constructor(private deps: CreateServiceUseCaseDependencies) {}

  async execute(
    categoryId: string,
    name: string,
    price: number,
    totalDuration: number,
    barberDuration: number,
    image?: string,
  ): Promise<ServiceProps> {
    const category = await this.deps.categoryRepo.findById(categoryId);
    if (!category) throw new ApiError(404, "Danh mục không tồn tại");
    if (!category.isActive)
      throw new ApiError(400, "Danh mục đang ẩn, không thể thêm dịch vụ");

    const serviceData = createService({
      categoryId,
      name,
      price,
      totalDuration,
      barberDuration,
      image,
    });

    return this.deps.serviceRepo.create(serviceData);
  }
}
