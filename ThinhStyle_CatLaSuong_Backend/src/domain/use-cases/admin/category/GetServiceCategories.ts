import { IServiceCategoryRepository } from "../../../../application/ports/repositories/IServiceCategoryRepository";
import { ServiceCategoryProps } from "../../../entities/types";

interface GetServiceCategoriesUseCaseDependencies {
  categoryRepo: IServiceCategoryRepository;
}

export class GetServiceCategoriesUseCase {
  constructor(private deps: GetServiceCategoriesUseCaseDependencies) {}

  async execute(
    includeInactive: boolean = false,
  ): Promise<ServiceCategoryProps[]> {
    if (includeInactive) {
      return this.deps.categoryRepo.findAll();
    }
    return this.deps.categoryRepo.findAllActive();
  }
}
