import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye, // Icon xem chi tiết
  Image as Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import dayjs from "dayjs";
import { Switch } from "@/components/ui/switch";
import type { Blog, PaginatedBlogResponse } from "@/types";
import { BlogEditorModal } from "../blog/BlogEditorModal";
import { useNavigate } from "react-router-dom";

const BlogManagement = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 1. Fetch dữ liệu
  const { data, isLoading } = useQuery<PaginatedBlogResponse>({
    queryKey: ["admin-blogs", page, searchTerm],
    queryFn: async () => {
      const res = await axiosInstance.get("/blogs/admin/all", {
        params: { page, limit: 5, search: searchTerm },
      });
      return res.data;
    },
  });

  // 2. Mutation Xóa
  const deleteMutation = useMutation({
    mutationFn: (id: string) => axiosInstance.delete(`/blogs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
      toast.success("Đã xóa vĩnh viễn bài viết");
    },
  });

  // 3. Mutation Toggle Trạng thái
  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      axiosInstance.patch(`/blogs/${id}/toggle`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
      toast.success("Đã cập nhật trạng thái hiển thị");
    },
    onError: () => {
      toast.error("Không thể thay đổi trạng thái");
    },
  });

  const handleEdit = (blog: Blog) => {
    setSelectedBlog(blog);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setSelectedBlog(null);
    setIsModalOpen(true);
  };

  return (
    <div className="p-6 space-y-8 bg-black min-h-screen text-white">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter">
            Quản lý <span className="text-orange">Bài viết</span>
          </h1>
        </div>
        <Button
          onClick={handleCreate}
          className="bg-orange hover:bg-orange/90 text-black font-black uppercase italic rounded-xl px-6"
        >
          <Plus className="mr-2 h-5 w-5" /> Viết bài mới
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          size={18}
        />
        <Input
          placeholder="TÌM THEO TIÊU ĐỀ..."
          className="pl-10 bg-zinc-900 border-zinc-800 text-white font-bold h-12 rounded-xl"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {/* Table */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/80">
              <th className="p-4 text-[10px] font-black uppercase text-zinc-500">
                Bài viết
              </th>
              <th className="p-4 text-[10px] font-black uppercase text-zinc-500">
                Ngày tạo
              </th>
              <th className="p-4 text-[10px] font-black uppercase text-zinc-500 text-center">
                Hiển thị
              </th>
              <th className="p-4 text-[10px] font-black uppercase text-zinc-500 text-right">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="p-20 text-center">
                  <Loader2
                    className="animate-spin text-orange mx-auto"
                    size={40}
                  />
                </td>
              </tr>
            ) : (
              data?.blogs.map((blog: Blog) => (
                <motion.tr
                  key={blog.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-zinc-800/30 group transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-10 flex-shrink-0">
                        <img
                          alt=""
                          src={blog.coverImage}
                          className="w-full h-full object-cover rounded-md border border-zinc-800"
                        />
                        {!blog.isActive && (
                          <div className="absolute inset-0 bg-black/60 rounded-md flex items-center justify-center">
                            <span className="text-[8px] font-bold text-white uppercase tracking-tighter">
                              Đang ẩn
                            </span>
                          </div>
                        )}
                      </div>
                      <p
                        className={`font-bold text-sm uppercase italic line-clamp-1 ${!blog.isActive ? "text-zinc-500" : "text-white"}`}
                      >
                        {blog.title}
                      </p>
                    </div>
                  </td>
                  <td className="p-4 text-xs font-bold text-zinc-500">
                    {dayjs(blog.createdAt).format("DD/MM/YYYY")}
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex justify-center">
                      <Switch
                        checked={blog.isActive}
                        onCheckedChange={(val) =>
                          toggleMutation.mutate({ id: blog.id, isActive: val })
                        }
                        className="data-[state=checked]:bg-orange data-[state=unchecked]:bg-zinc-700"
                      />
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-1">
                      {/* NÚT XEM CHI TIẾT */}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => navigate(`/admin/blogs/${blog.id}`)}
                        className="text-zinc-500 hover:text-blue-400 hover:bg-blue-400/10"
                        title="Xem chi tiết"
                      >
                        <Eye size={16} />
                      </Button>

                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(blog)}
                        className="text-zinc-500 hover:text-orange hover:bg-orange/10"
                        title="Chỉnh sửa"
                      >
                        <Pencil size={16} />
                      </Button>

                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                          window.confirm("Xóa vĩnh viễn bài viết này?") &&
                          deleteMutation.mutate(blog.id)
                        }
                        className="text-zinc-500 hover:text-red-500 hover:bg-red-500/10"
                        title="Xóa"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-zinc-500 font-bold uppercase">
          Tổng: {data?.total || 0} bài viết
        </p>
        <div className="flex gap-2">
          <Button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            variant="outline"
            className="border-zinc-800 bg-zinc-900 h-8 w-8 p-0 text-white"
          >
            <ChevronLeft size={16} />
          </Button>
          <Button
            disabled={!data || page * 5 >= data.total}
            onClick={() => setPage((p) => p + 1)}
            variant="outline"
            className="border-zinc-800 bg-zinc-900 h-8 w-8 p-0 text-white"
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      <BlogEditorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        blog={selectedBlog}
      />
    </div>
  );
};

export default BlogManagement;
