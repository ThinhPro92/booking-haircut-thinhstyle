import { IServiceCategoryRepository } from "../../../../application/ports/repositories/IServiceCategoryRepository";
import { ApiError } from "../../../../shared/utils/ApiError";
import { createServiceCategory } from "../../../entities/ServiceCategory";
import { ServiceCategoryProps } from "../../../entities/types";

interface CreateServiceCategoryUseCaseDependencies {
  categoryRepo: IServiceCategoryRepository;
}

export class CreateServiceCategoryUseCase {
  constructor(private deps: CreateServiceCategoryUseCaseDependencies) {}

  async execute(
    name: string,
    orderIndex?: number,
  ): Promise<ServiceCategoryProps> {
    const existing = await this.deps.categoryRepo.findByName(name);
    if (existing) throw new ApiError(409, "Tên danh mục đã tồn tại");

    const categoryData = createServiceCategory({
      name,
      orderIndex: orderIndex ?? 0,
    });

    return this.deps.categoryRepo.create(categoryData);
  }
}
