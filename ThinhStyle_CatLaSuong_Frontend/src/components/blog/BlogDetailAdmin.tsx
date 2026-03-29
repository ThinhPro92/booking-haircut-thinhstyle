import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronLeft,
  Pencil,
  Trash2,
  EyeOff,
  Eye,
  CalendarDays,
} from "lucide-react";
import dayjs from "dayjs";
import { toast } from "sonner";

const BlogDetailAdmin = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // 1. Fetch data
  const { data: blog, isLoading } = useQuery({
    queryKey: ["admin-blog-detail", id],
    queryFn: () =>
      axiosInstance.get(`/blogs/${id}`).then((res) => res.data.data),
    enabled: !!id,
  });

  // 2. Mutation Xóa
  const deleteMutation = useMutation({
    mutationFn: () => axiosInstance.delete(`/blogs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
      toast.success("Đã xóa bài viết");
      navigate("/admin/blogs"); // Quay lại danh sách
    },
  });

  // 3. Mutation Toggle Ẩn/Hiện
  const toggleMutation = useMutation({
    mutationFn: (isActive: boolean) =>
      axiosInstance.patch(`/blogs/${id}/toggle`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blog-detail", id] });
      toast.success("Đã cập nhật trạng thái");
    },
  });

  if (isLoading) return <DetailSkeleton />;

  if (!blog)
    return (
      <div className="text-white p-20 text-center">
        Không tìm thấy bài viết.
      </div>
    );

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* ADMIN ACTION BAR (Thanh công cụ cố định) */}
      <div className="sticky top-0 z-50 bg-zinc-900/90 backdrop-blur-md border-b border-zinc-800 p-4">
        <div className="container mx-auto max-w-5xl flex justify-between items-center">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="text-zinc-400 hover:text-white"
          >
            <ChevronLeft className="mr-2" size={18} /> QUAY LẠI
          </Button>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => toggleMutation.mutate(!blog.isActive)}
              className="border-zinc-700 bg-transparent text-zinc-300 hover:bg-zinc-800"
            >
              {blog.isActive ? (
                <EyeOff size={16} className="mr-2" />
              ) : (
                <Eye size={16} className="mr-2" />
              )}
              {blog.isActive ? "ẨN BÀI VIẾT" : "HIỂN THỊ"}
            </Button>

            <Button
              className="bg-orange hover:bg-orange/90 text-black font-bold"
              onClick={() => navigate(`/admin/blogs?edit=${id}`)} // Mẹo: Điều hướng về trang danh sách và mở modal edit
            >
              <Pencil size={16} className="mr-2" /> CHỈNH SỬA
            </Button>

            <Button
              variant="destructive"
              onClick={() =>
                window.confirm("Xóa vĩnh viễn?") && deleteMutation.mutate()
              }
            >
              <Trash2 size={16} />
            </Button>
          </div>
        </div>
      </div>

      {/* CONTENT AREA (Giống Client nhưng có Badge trạng thái) */}
      <div className="container mx-auto max-w-4xl px-4 mt-10">
        {!blog.isActive && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl mb-6 text-center text-xs font-black uppercase tracking-widest">
            Bài viết này đang bị ẨN với người dùng
          </div>
        )}

        <img
          src={blog.coverImage}
          className="w-full h-[400px] object-cover rounded-3xl border border-zinc-800 mb-10"
          alt={blog.title}
        />

        <h1 className="text-5xl font-black italic uppercase tracking-tighter mb-6 leading-none">
          {blog.title}
        </h1>

        <div className="flex items-center gap-4 text-zinc-500 text-xs font-bold uppercase mb-10">
          <CalendarDays size={14} className="text-orange" />
          {dayjs(blog.createdAt).format("DD MMMM, YYYY")}
          <span className="px-2 py-1 bg-zinc-800 rounded text-orange">
            ADMIN VIEW
          </span>
        </div>

        <div
          className="prose prose-invert prose-orange max-w-none"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />
      </div>
    </div>
  );
};

// Skeleton khi load bài viết
const DetailSkeleton = () => (
  <div className="min-h-screen bg-black p-10 space-y-8">
    <Skeleton className="h-12 w-full bg-zinc-900 rounded-xl" />
    <div className="max-w-4xl mx-auto space-y-6">
      <Skeleton className="h-[400px] w-full bg-zinc-900 rounded-3xl" />
      <Skeleton className="h-10 w-3/4 bg-zinc-900" />
      <Skeleton className="h-32 w-full bg-zinc-900" />
    </div>
  </div>
);

export default BlogDetailAdmin;
