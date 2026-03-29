import { IBlogRepository } from "../../../../application/ports/repositories/IBlogRepository";
import { BlogProps } from "../../../entities/types";

export class ToggleBlogActiveUseCase {
  constructor(private deps: { blogRepo: IBlogRepository }) {}

  async execute(id: string, isActive: boolean): Promise<BlogProps> {
    return this.deps.blogRepo.toggleActive(id, isActive);
  }
}
