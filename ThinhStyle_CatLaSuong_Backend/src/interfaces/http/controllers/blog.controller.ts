import { Request, Response, NextFunction } from "express";
import { BlogRepository } from "../../../infrastructure/repositories/BlogRepository";
import { toBlogResponse } from "../../../domain/entities/Blog";
import { GetPublicBlogsUseCase } from "../../../domain/use-cases/admin/blogs/GetPublicBlogs";
import { CreateBlogUseCase } from "../../../domain/use-cases/admin/blogs/CreateBlog";
import { UpdateBlogUseCase } from "../../../domain/use-cases/admin/blogs/UpdateBlog";
import { ToggleBlogActiveUseCase } from "../../../domain/use-cases/admin/blogs/ToggleBlogActive";
import { GetAllBlogsUseCase } from "../../../domain/use-cases/admin/blogs/GetAllBlogs";
import { DeleteBlogUseCase } from "../../../domain/use-cases/admin/blogs/DeleteBlog";
import { GetBlogByIdUseCase } from "../../../domain/use-cases/admin/blogs/GetBlogById";
import { uploadImage } from "../../../shared/utils/cloudinary";
import multer from "multer";

const storage = multer.memoryStorage();
const blogRepo = new BlogRepository();
const getPublicBlogsUseCase = new GetPublicBlogsUseCase({ blogRepo });
const createBlogUseCase = new CreateBlogUseCase({ blogRepo });
const updateBlogUseCase = new UpdateBlogUseCase({ blogRepo });
const toggleBlogUseCase = new ToggleBlogActiveUseCase({ blogRepo });
const getAllBlogsUseCase = new GetAllBlogsUseCase({ blogRepo });
const deleteBlogUseCase = new DeleteBlogUseCase({ blogRepo });
const getBlogByIdUseCase = new GetBlogByIdUseCase({ blogRepo });

export const upload = multer({ storage });

export const blogController = {
  getPublicBlogs: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const blogs = await getPublicBlogsUseCase.execute();
      res.json({
        success: true,
        data: blogs.map(toBlogResponse),
      });
    } catch (err) {
      next(err);
    }
  },

  createBlog: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const adminId = req.user?.id;
      const file = req.file;
      const { title, content } = req.body;

      console.log("Check Request Body:", { title, content });
      console.log("Check File:", file);

      if (!file) {
        return res.status(400).json({
          success: false,
          message:
            "Server không nhận được file. Hãy kiểm tra key 'coverImage' ở Frontend",
        });
      }

      const blog = await createBlogUseCase.execute(
        adminId!,
        { title, content },
        file,
      );

      res.status(201).json({ success: true, data: blog });
    } catch (err) {
      console.error("Lỗi tại CreateBlog Controller:", err);
      next(err);
    }
  },

  updateBlog: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const file = req.file;

      let updateData = { ...req.body };

      if (file) {
        const imageUrl = await uploadImage(file);
        updateData.coverImage = imageUrl;
      }

      const updated = await updateBlogUseCase.execute(id, updateData);

      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  },

  toggleActive: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;

      const { isActive } = req.body;
      const result = await toggleBlogUseCase.execute(id, isActive);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },
  getAllBlogs: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { search, page, limit } = req.query;
      const result = await getAllBlogsUseCase.execute({
        search: search as string,
        page: Number(page) || 1,
        limit: Number(limit) || 10,
      });
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },

  getBlogDetail: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const blog = await getBlogByIdUseCase.execute(req.params.id as string);
      res.json({ success: true, data: blog });
    } catch (err) {
      next(err);
    }
  },

  deleteBlog: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await deleteBlogUseCase.execute(req.params.id as string);
      res.json({ success: true, message: "Xóa thành công" });
    } catch (err) {
      next(err);
    }
  },
};
