import { BlogProps } from "./types";

export function createBlog(
  props: Omit<BlogProps, "id" | "createdAt" | "updatedAt" | "isActive">,
): BlogProps {
  const now = new Date();
  return {
    ...props,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
}

export function toBlogResponse(blog: BlogProps) {
  return {
    id: blog.id,
    title: blog.title,
    content: blog.content,
    coverImage: blog.coverImage,
    isActive: blog.isActive,
    createdAt: blog.createdAt,
  };
}
