import { ServiceCategoryProps } from "../../../domain/entities/types";

export interface IServiceCategoryRepository {
  findById(id: string): Promise<ServiceCategoryProps | null>;
  findByName(name: string): Promise<ServiceCategoryProps | null>;
  findAllActive(): Promise<ServiceCategoryProps[]>;
  findAll(): Promise<ServiceCategoryProps[]>; // admin xem cả ẩn
  create(category: ServiceCategoryProps): Promise<ServiceCategoryProps>;
  update(category: ServiceCategoryProps): Promise<ServiceCategoryProps>;
  toggleActive(id: string, isActive: boolean): Promise<ServiceCategoryProps>;
}
