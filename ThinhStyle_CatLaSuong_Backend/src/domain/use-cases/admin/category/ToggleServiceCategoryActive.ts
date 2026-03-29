import { IServiceCategoryRepository } from "../../../../application/ports/repositories/IServiceCategoryRepository";
import { ApiError } from "../../../../shared/utils/ApiError";
import { ServiceCategoryProps } from "../../../entities/types";

interface ToggleServiceCategoryActiveUseCaseDependencies {
  categoryRepo: IServiceCategoryRepository;
}

export class ToggleServiceCategoryActiveUseCase {
  constructor(private deps: ToggleServiceCategoryActiveUseCaseDependencies) {}

  async execute(id: string, isActive: boolean): Promise<ServiceCategoryProps> {
    const category = await this.deps.categoryRepo.findById(id);
    if (!category) throw new ApiError(404, "Danh mục không tồn tại");

    return this.deps.categoryRepo.toggleActive(id, isActive);
  }
}
