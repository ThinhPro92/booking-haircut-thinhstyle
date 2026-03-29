import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Calendar, User, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom"; // Thêm Link để điều hướng
import dayjs from "dayjs";

// Interface đồng bộ với thực tế
interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  category: string;
  thumbnail: string;
  coverImage: string; // Thêm coverImage phòng trường hợp thumbnail trống
  createdAt: string;
}

const BlogPage = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: posts = [], isLoading } = useQuery<BlogPost[]>({
    queryKey: ["blog-posts"],
    queryFn: async () => {
      const res = await axiosInstance.get("/blogs");
      // Lưu ý: Kiểm tra lại cấu trúc res.data của bạn
      return res.data.data;
    },
  });

  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="text-orange animate-spin w-10 h-10" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header Section */}
        <div className="text-center mb-16">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter mb-4"
          >
            Tin tức <span className="text-orange">&</span> Xu hướng
          </motion.h1>
          <p className="text-zinc-500 max-w-lg mx-auto uppercase text-sm font-bold tracking-widest">
            Cập nhật những kỹ thuật cắt tóc và phong cách mới nhất từ ThinhStyle
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md mx-auto mb-12">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
          <Input
            placeholder="Tìm kiếm bài viết..."
            className="bg-zinc-900 border-zinc-800 pl-10 h-12 rounded-full focus:border-orange transition-all text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="bg-zinc-900 border-zinc-800 overflow-hidden group hover:border-orange/50 transition-all h-full flex flex-col">
                {/* Ảnh bài viết - Đã xóa ảnh mặc định */}
                <Link
                  to={`/blog/${post.id}`}
                  className="relative h-56 overflow-hidden block"
                >
                  <img
                    src={post.thumbnail || post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {
                      // Fallback nếu ảnh thật bị lỗi link
                      (e.currentTarget as HTMLImageElement).src =
                        "https://placehold.co/600x400/18181b/f59e0b?text=THINHSTYLE";
                    }}
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-orange text-black text-[10px] font-black px-3 py-1 uppercase italic">
                      {post.category || "BARBER"}
                    </span>
                  </div>
                </Link>

                <CardHeader className="flex-1">
                  <div className="flex items-center gap-4 text-zinc-500 text-[11px] uppercase font-bold mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />{" "}
                      {dayjs(post.createdAt).format("DD/MM/YYYY")}
                    </span>
                    <span className="flex items-center gap-1">
                      <User size={12} /> {post.author || "Admin"}
                    </span>
                  </div>
                  <Link to={`/blog/${post.id}`}>
                    <CardTitle className="text-white text-xl font-black italic uppercase group-hover:text-orange transition-colors line-clamp-2 leading-tight">
                      {post.title}
                    </CardTitle>
                  </Link>
                </CardHeader>

                <CardContent>
                  <p className="text-zinc-400 text-sm line-clamp-3 mb-6 leading-relaxed">
                    {post.excerpt}
                  </p>
                  <Button
                    asChild
                    variant="ghost"
                    className="p-0 hover:bg-transparent text-orange font-black italic uppercase group/btn"
                  >
                    <Link to={`/blog/${post.id}`}>
                      Đọc thêm
                      <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover/btn:translate-x-2" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {filteredPosts.length === 0 && !isLoading && (
          <div className="text-center py-20">
            <div className="inline-block p-6 rounded-full bg-zinc-900 mb-4">
              <Search className="w-10 h-10 text-zinc-700" />
            </div>
            <p className="text-zinc-500 uppercase font-bold tracking-widest">
              Không tìm thấy bài viết nào phù hợp.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogPage;
