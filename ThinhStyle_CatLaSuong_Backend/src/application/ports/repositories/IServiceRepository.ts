import { ServiceProps } from "../../../domain/entities/types";

export interface IServiceRepository {
  findById(id: string): Promise<ServiceProps | null>;
  findByCategoryId(categoryId: string): Promise<ServiceProps[]>;
  findAllActive(): Promise<ServiceProps[]>;
  findAll(includeDeleted?: boolean): Promise<ServiceProps[]>;
  create(service: ServiceProps): Promise<ServiceProps>;
  update(service: ServiceProps): Promise<ServiceProps>;
  deleteSoft(id: string): Promise<void>;
  restore(id: string): Promise<void>;
}
