import { IBlogRepository } from "../../../../application/ports/repositories/IBlogRepository";

export class DeleteBlogUseCase {
  constructor(private deps: { blogRepo: IBlogRepository }) {}

  async execute(id: string): Promise<void> {
    return this.deps.blogRepo.delete(id);
  }
}
