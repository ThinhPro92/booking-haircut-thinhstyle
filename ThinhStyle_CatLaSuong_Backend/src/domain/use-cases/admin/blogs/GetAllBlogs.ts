import { IBlogRepository } from "../../../../application/ports/repositories/IBlogRepository";
import { BlogProps } from "../../../entities/types";

export class GetAllBlogsUseCase {
  constructor(private deps: { blogRepo: IBlogRepository }) {}

  async execute(query: {
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ blogs: BlogProps[]; total: number }> {
    return this.deps.blogRepo.findAll(query);
  }
}
