import { BlogProps } from "../../../domain/entities/types";

export interface IBlogRepository {
  create(blog: BlogProps): Promise<BlogProps>;
  findAll(query: {
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ blogs: BlogProps[]; total: number }>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<BlogProps | null>;
  findAllActive(): Promise<BlogProps[]>;
  update(blog: BlogProps): Promise<BlogProps>;
  toggleActive(id: string, isActive: boolean): Promise<BlogProps>;
}
