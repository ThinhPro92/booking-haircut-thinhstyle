import { IBlogRepository } from "../../../../application/ports/repositories/IBlogRepository";
import { BlogProps } from "../../../entities/types";
import { ApiError } from "../../../../shared/utils/ApiError";

export class GetBlogByIdUseCase {
  constructor(private deps: { blogRepo: IBlogRepository }) {}

  async execute(id: string): Promise<BlogProps> {
    const blog = await this.deps.blogRepo.findById(id);
    if (!blog) throw new ApiError(404, "Không tìm thấy bài viết");
    return blog;
  }
}
