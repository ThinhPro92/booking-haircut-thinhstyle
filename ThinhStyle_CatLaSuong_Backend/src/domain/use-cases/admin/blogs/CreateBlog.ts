import { IBlogRepository } from "../../../../application/ports/repositories/IBlogRepository";
import { createBlog } from "../../../entities/Blog";
import { BlogProps } from "../../../entities/types";
import { uploadImage } from "../../../../shared/utils/cloudinary";

export class CreateBlogUseCase {
  constructor(private deps: { blogRepo: IBlogRepository }) {}

  async execute(
    adminId: string,
    data: { title: string; content: string },
    file?: Express.Multer.File,
  ): Promise<BlogProps> {
    if (!file) throw new Error("Vui lòng tải lên ảnh cover");

    const imageUrl = await uploadImage(file);

    const blogData = createBlog({
      title: data.title,
      content: data.content,
      coverImage: imageUrl,
      createdBy: adminId,
    });

    return this.deps.blogRepo.create(blogData);
  }
}
