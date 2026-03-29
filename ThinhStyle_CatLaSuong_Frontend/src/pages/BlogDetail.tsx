import { useParams, Link } from "react-router-dom"; // Thêm Link vào đây
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, User, ChevronLeft } from "lucide-react";
import dayjs from "dayjs";

const BlogDetail = () => {
  const { id } = useParams<{ id: string }>();

  const { data: blog, isLoading } = useQuery({
    queryKey: ["blog", id],
    queryFn: () =>
      axiosInstance.get(`/blogs/${id}`).then((res) => res.data.data),
    enabled: !!id,
  });

  if (isLoading)
    return (
      <div className="min-h-screen bg-black p-10">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-10 w-3/4 bg-zinc-900" />
          <Skeleton className="h-[400px] w-full bg-zinc-900 rounded-3xl" />
          <Skeleton className="h-32 w-full bg-zinc-900" />
        </div>
      </div>
    );

  if (!blog)
    return (
      <div className="text-white text-center py-20">
        Bài viết không tồn tại.
      </div>
    );

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      {/* Banner Image */}
      <div className="relative h-[50vh] w-full">
        <img
          src={blog.thumbnail || blog.coverImage}
          alt={blog.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

        <div className="absolute bottom-10 left-0 w-full px-4">
          <div className="container mx-auto max-w-4xl">
            <Link
              to="/blog"
              className="flex items-center gap-2 text-orange font-bold text-xs uppercase mb-4 hover:translate-x-[-5px] transition-transform"
            >
              <ChevronLeft size={16} /> Quay lại blog
            </Link>
            <h1 className="text-4xl md:text-6xl font-black italic uppercase leading-none">
              {blog.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-4xl px-4 mt-10">
        <div className="flex items-center gap-6 mb-10 pb-6 border-b border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-widest">
          <span className="flex items-center gap-2">
            <CalendarDays size={14} className="text-orange" />{" "}
            {dayjs(blog.createdAt).format("DD/MM/YYYY")}
          </span>
          <span className="flex items-center gap-2">
            <User size={14} className="text-orange" /> {blog.author || "Admin"}
          </span>
        </div>

        {/* Nội dung bài viết */}
        <div
          className="prose prose-invert prose-orange max-w-none 
          prose-headings:italic prose-headings:uppercase prose-headings:font-black
          prose-p:text-zinc-400 prose-p:leading-relaxed text-lg"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

        <div className="mt-20 pt-10 border-t border-zinc-800 flex justify-center">
          <Button
            asChild
            className="bg-zinc-900 hover:bg-orange hover:text-black border border-zinc-800 text-white font-bold h-14 px-10 rounded-2xl transition-all"
          >
            <Link to="/blog">KHÁM PHÁ BÀI VIẾT KHÁC</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BlogDetail;
