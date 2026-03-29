import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import { ImagePlus, X } from "lucide-react"; // Thêm icon

interface AddStaffFormData {
  name: string;
  email: string;
  avatarFile: File | null;
}

interface AddStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddStaffModal({ isOpen, onClose }: AddStaffModalProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [formData, setFormData] = useState<AddStaffFormData>({
    name: "",
    email: "",
    avatarFile: null,
  });

  // Xử lý khi chọn ảnh
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, avatarFile: file });
      setPreviewUrl(URL.createObjectURL(file)); // Tạo link tạm để xem trước
    }
  };

  const handleClose = () => {
    setFormData({ name: "", email: "", avatarFile: null });
    setPreviewUrl(null);
    onClose();
  };

  const mutation = useMutation({
    mutationFn: (data: AddStaffFormData) => {
      const body = new FormData();
      body.append("name", data.name);
      body.append("email", data.email);
      if (data.avatarFile) {
        body.append("avatar", data.avatarFile); // Key 'avatar' khớp với upload.single("avatar")
      }

      return axiosInstance.post("/admin/staffs", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminStaffs"] });
      toast.success("Đã tạo tài khoản thợ thành công!");
      handleClose();
    },
    onError: (error: unknown) => {
      if (isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? "Có lỗi xảy ra");
      }
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-orange uppercase italic font-black text-2xl">
            Thêm Thợ Cắt Mới
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* PHẦN UPLOAD ẢNH */}
          <div className="flex flex-col items-center justify-center space-y-2">
            <div
              className="relative w-24 h-24 border-2 border-dashed border-zinc-700 rounded-full flex items-center justify-center overflow-hidden bg-zinc-900 hover:border-orange/50 transition-all cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <ImagePlus className="w-6 h-6 text-white" />
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center text-zinc-500">
                  <ImagePlus className="w-6 h-6" />
                  <span className="text-[10px] uppercase font-bold">
                    Ảnh thợ
                  </span>
                </div>
              )}
            </div>
            <input
              aria-label="3"
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
            {previewUrl && (
              <button
                onClick={() => {
                  setPreviewUrl(null);
                  setFormData({ ...formData, avatarFile: null });
                }}
                className="text-[10px] text-red-500 flex items-center hover:underline"
              >
                <X className="w-3 h-3 mr-1" /> Gỡ ảnh
              </button>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-zinc-500 ml-1">
              Họ và tên
            </label>
            <Input
              value={formData.name}
              placeholder="Ví dụ: Nguyễn Văn A"
              className="bg-zinc-900 border-zinc-800 focus:border-orange/50 transition-all"
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-zinc-500 ml-1">
              Email đăng nhập
            </label>
            <Input
              value={formData.email}
              type="email"
              placeholder="barber@gmail.com"
              className="bg-zinc-900 border-zinc-800 focus:border-orange/50 transition-all"
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>

          {/* <div className="bg-orange/10 p-3 rounded-md border border-orange/20">
            <p className="text-[10px] text-orange italic text-center">
              * Mật khẩu mặc định: <b>123456</b>. <br />
              Hệ thống sẽ yêu cầu thợ đổi mật khẩu ngay sau khi đăng nhập.
            </p>
          </div> */}

          <Button
            onClick={() => mutation.mutate(formData)}
            disabled={mutation.isPending || !formData.name || !formData.email}
            className="w-full bg-orange text-black font-black uppercase italic hover:bg-orange/80 h-12"
          >
            {mutation.isPending
              ? "ĐANG XỬ LÝ ẢNH & TẠO..."
              : "XÁC NHẬN GIA NHẬP"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
