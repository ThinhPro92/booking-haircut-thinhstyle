import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { axiosInstance } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Blog } from "@/types";
import { AxiosError } from "axios";

import {
  Editor,
  EditorProvider,
  Toolbar,
  BtnBold,
  BtnItalic,
  BtnUnderline,
  BtnStrikeThrough,
  BtnNumberedList,
  BtnBulletList,
  BtnLink,
  BtnClearFormatting,
  BtnStyles,
} from "react-simple-wysiwyg";

interface Props {
  blog: Blog | null;
  isOpen: boolean;
  onClose: () => void;
}

interface ApiError {
  message: string;
}

export const BlogEditorModal = ({ blog, isOpen, onClose }: Props) => {
  const queryClient = useQueryClient();

  const [title, setTitle] = useState<string>(blog?.title || "");
  const [content, setContent] = useState<string>(blog?.content || "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>(blog?.coverImage || "");

  const mutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const config = {
        headers: { "Content-Type": "multipart/form-data" },
      };

      if (blog) {
        return axiosInstance.put(`/blogs/${blog.id}`, formData, config);
      }
      return axiosInstance.post("/blogs", formData, config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
      toast.success(blog ? "Cập nhật thành công" : "Tạo bài viết thành công");
      onClose();
    },
    onError: (err: AxiosError<ApiError>) => {
      // In lỗi chi tiết ra console để nhìn thấy lỗi thật từ Backend
      console.error("Lỗi Backend:", err.response?.data);
      toast.error(err.response?.data?.message || "Đã có lỗi xảy ra");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!content || content.trim() === "" || content === "<p><br></p>") {
      return toast.error("Vui lòng nhập nội dung bài viết");
    }

    if (!blog && !file) {
      return toast.error("Vui lòng chọn ảnh bìa");
    }

    const formData = new FormData();

    // 1. Append các trường text trước
    formData.append("title", title.trim());
    formData.append("content", content);

    // 2. Append file SAU CÙNG và kiểm tra đối tượng file
    if (file) {
      console.log("File chuẩn bị gửi:", file.name, file.size, file.type);
      formData.append("coverImage", file);
    }

    mutation.mutate(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-3xl max-h-[90vh] overflow-y-auto custom-scrollbar">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter text-orange">
            {blog ? "CHỈNH SỬA BÀI VIẾT" : "SOẠN THẢO BLOG MỚI"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label className="uppercase text-[10px] font-black text-zinc-500 tracking-widest">
              Tiêu đề bài viết
            </Label>
            <Input
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitle(e.target.value)
              }
              placeholder="NHẬP TIÊU ĐỀ..."
              className="bg-zinc-900 border-zinc-800 focus:border-orange font-bold h-12"
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="uppercase text-[10px] font-black text-zinc-500 tracking-widest">
              Ảnh bìa (Cover Image)
            </Label>
            <div className="flex gap-4 items-center p-4 bg-zinc-900/50 rounded-xl border border-zinc-800">
              <div className="w-32 h-20 rounded-lg border border-zinc-700 overflow-hidden bg-zinc-800 flex-shrink-0 flex items-center justify-center">
                {preview ? (
                  <img
                    src={preview}
                    alt="preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="text-zinc-600" />
                )}
              </div>
              <Input
                type="file"
                accept="image/*"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setFile(f);
                    setPreview(URL.createObjectURL(f));
                  }
                }}
                className="bg-transparent border-zinc-700 file:text-orange file:font-bold"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="uppercase text-[10px] font-black text-zinc-500 tracking-widest">
              Nội dung chi tiết
            </Label>
            <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden min-h-[350px] editor-container">
              <EditorProvider>
                <Editor
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  containerProps={{
                    style: {
                      minHeight: "300px",
                      backgroundColor: "#09090b",
                      color: "white",
                      border: "none",
                    },
                  }}
                >
                  <Toolbar>
                    <BtnStyles />
                    <BtnBold />
                    <BtnItalic />
                    <BtnUnderline />
                    <BtnStrikeThrough />
                    <BtnNumberedList />
                    <BtnBulletList />
                    <BtnLink />
                    <BtnClearFormatting />
                  </Toolbar>
                </Editor>
              </EditorProvider>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="uppercase font-black text-[10px] tracking-widest"
            >
              Hủy
            </Button>
            <Button
              disabled={mutation.isPending}
              className="bg-orange hover:bg-orange/90 text-black font-black uppercase italic px-10 rounded-xl h-12"
            >
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "LƯU BÀI VIẾT"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>

      <style>{`
        /* Fix lỗi mất định dạng Header/List do Tailwind Reset */
        .rsw-content { 
          padding: 1.5rem !important; 
          outline: none !important; 
          line-height: 1.6;
        }
        .rsw-content h1 { font-size: 2rem; font-weight: 800; margin-bottom: 1rem; color: #f97316; }
        .rsw-content h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.75rem; }
        .rsw-content ul { list-style-type: disc !important; padding-left: 1.5rem !important; margin-bottom: 1rem; }
        .rsw-content ol { list-style-type: decimal !important; padding-left: 1.5rem !important; margin-bottom: 1rem; }
        .rsw-content li { display: list-item !important; margin-bottom: 0.25rem; }
        .rsw-content a { color: #f97316; text-decoration: underline; }

        /* Giao diện Toolbar */
        .rsw-editor { background: #09090b !important; border: none !important; }
        .rsw-toolbar { 
          background: #18181b !important; 
          border-bottom: 1px solid #27272a !important; 
          padding: 0.5rem !important;
        }
        
        /* Fix lỗi dropdown Header bị trắng xóa font */
        .rsw-toolbar select {
          background: #27272a !important;
          color: white !important;
          border: 1px solid #3f3f46 !important;
          border-radius: 4px;
          padding: 2px 4px;
        }

        .rsw-btn { color: #a1a1aa !important; }
        .rsw-btn:hover { background: #27272a !important; color: white !important; }
        .rsw-btn[data-active="true"] { color: #f97316 !important; background: #27272a !important; }
      `}</style>
    </Dialog>
  );
};
