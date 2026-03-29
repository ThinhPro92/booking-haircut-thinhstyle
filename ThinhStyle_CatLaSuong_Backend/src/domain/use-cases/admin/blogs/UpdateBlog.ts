import { IBlogRepository } from "../../../../application/ports/repositories/IBlogRepository";
import { ApiError } from "../../../../shared/utils/ApiError";
import { BlogProps } from "../../../entities/types";

export class UpdateBlogUseCase {
  constructor(private deps: { blogRepo: IBlogRepository }) {}

  async execute(id: string, data: Partial<BlogProps>): Promise<BlogProps> {
    const existingBlog = await this.deps.blogRepo.findById(id);
    if (!existingBlog) throw new ApiError(404, "Blog không tồn tại");

    const updatedData: BlogProps = {
      ...existingBlog,
      ...data,
      updatedAt: new Date(),
    };

    return this.deps.blogRepo.update(updatedData);
  }
}
