import { IServiceRepository } from "../../../../application/ports/repositories/IServiceRepository";
import { ServiceProps } from "../../../entities/types";

interface GetServicesDependencies {
  serviceRepo: IServiceRepository;
}

interface GetServicesFilter {
  categoryId?: string;
  includeInactive?: boolean;
}

export class GetServicesUseCase {
  constructor(private deps: GetServicesDependencies) {}

  async execute(filter: GetServicesFilter): Promise<ServiceProps[]> {
    let services: ServiceProps[];

    if (filter.categoryId) {
      const all = await this.deps.serviceRepo.findAll(true);
      services = all.filter((s) => s.categoryId === filter.categoryId);
    } else {
      services = await this.deps.serviceRepo.findAll(filter.includeInactive);
    }

    if (!filter.includeInactive) {
      return services.filter((s) => s.isActive);
    }

    return services;
  }
}
