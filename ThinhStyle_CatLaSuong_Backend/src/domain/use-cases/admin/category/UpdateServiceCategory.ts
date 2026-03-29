import { IServiceCategoryRepository } from "../../../../application/ports/repositories/IServiceCategoryRepository";
import { ApiError } from "../../../../shared/utils/ApiError";
import { ServiceCategoryProps } from "../../../entities/types";

interface UpdateServiceCategoryUseCaseDependencies {
  categoryRepo: IServiceCategoryRepository;
}

export class UpdateServiceCategoryUseCase {
  constructor(private deps: UpdateServiceCategoryUseCaseDependencies) {}

  async execute(
    id: string,
    updates: Partial<Pick<ServiceCategoryProps, "name" | "orderIndex">>,
  ): Promise<ServiceCategoryProps> {
    const category = await this.deps.categoryRepo.findById(id);
    if (!category) throw new ApiError(404, "Danh mục không tồn tại");

    const updatedProps = {
      ...category,
      ...updates,
      updatedAt: new Date(),
    };

    return this.deps.categoryRepo.update(updatedProps);
  }
}
