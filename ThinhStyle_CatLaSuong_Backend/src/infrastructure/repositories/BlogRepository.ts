import { IBlogRepository } from "../../application/ports/repositories/IBlogRepository";
import { createBlog } from "../../domain/entities/Blog";
import { BlogProps } from "../../domain/entities/types";
import { BlogModel } from "../database/models/Blog.model";

export class BlogRepository implements IBlogRepository {
  async create(blog: BlogProps): Promise<BlogProps> {
    const doc = new BlogModel({
      title: blog.title,
      content: blog.content,
      cover_image: blog.coverImage,
      is_active: blog.isActive,
      created_by: blog.createdBy,
    });
    await doc.save();
    return this.mapToEntity(doc.toObject());
  }
  async findAll(query: { search?: string; page?: number; limit?: number }) {
    const { search, page = 1, limit = 10 } = query;
    const filter = search ? { title: { $regex: search, $options: "i" } } : {};

    const [blogs, total] = await Promise.all([
      BlogModel.find(filter)
        .sort({ created_at: -1 })
        .limit(limit)
        .skip((page - 1) * limit)
        .lean(),
      BlogModel.countDocuments(filter),
    ]);

    return {
      blogs: blogs.map(this.mapToEntity),
      total,
    };
  }
  async findById(id: string): Promise<BlogProps | null> {
    const doc = await BlogModel.findById(id).lean().exec();
    if (!doc) return null;
    return this.mapToEntity(doc);
  }
  async delete(id: string): Promise<void> {
    const result = await BlogModel.findByIdAndDelete(id).exec();
    if (!result) throw new Error("Blog not found to delete");
  }
  async findAllActive(): Promise<BlogProps[]> {
    const docs = await BlogModel.find({ is_active: true })
      .sort({ created_at: -1 })
      .lean()
      .exec();
    return docs.map(this.mapToEntity);
  }

  async update(blog: BlogProps): Promise<BlogProps> {
    if (!blog.id) throw new Error("Blog ID required");
    const updated = await BlogModel.findByIdAndUpdate(
      blog.id,
      {
        title: blog.title,
        content: blog.content,
        cover_image: blog.coverImage,
        updated_at: new Date(),
      },
      { new: true },
    )
      .lean()
      .exec();
    if (!updated) throw new Error("Blog not found");
    return this.mapToEntity(updated);
  }

  async toggleActive(id: string, isActive: boolean): Promise<BlogProps> {
    const updated = await BlogModel.findByIdAndUpdate(
      id,
      { is_active: isActive },
      { new: true },
    )
      .lean()
      .exec();
    if (!updated) throw new Error("Blog not found");
    return this.mapToEntity(updated);
  }

  private mapToEntity(doc: any): BlogProps {
    return {
      id: doc._id.toString(),
      title: doc.title,
      content: doc.content,
      coverImage: doc.cover_image,
      isActive: doc.is_active,
      createdBy: doc.created_by.toString(),
      createdAt: doc.created_at,
      updatedAt: doc.updated_at,
    };
  }
}
