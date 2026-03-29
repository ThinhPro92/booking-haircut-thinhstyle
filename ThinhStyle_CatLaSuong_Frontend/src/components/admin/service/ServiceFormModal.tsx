import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Scissors, ImagePlus } from "lucide-react";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import type { Service, ServiceCategory, APIResponse } from "@/types";
import { AxiosError } from "axios";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ServiceFormModalProps {
  service: Service | null;
  isOpen: boolean;
  onClose: () => void;
}

interface ApiErrorResponse {
  success: boolean;
  message?: string;
  errors?: Array<{ message: string }>;
}

const ServiceFormModal = ({
  service,
  isOpen,
  onClose,
}: ServiceFormModalProps) => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const [formData, setFormData] = useState({
    name: "",
    price: 50000, // Khởi đầu 50.000đ
    totalDuration: 20, // Khởi đầu 20p
    barberDuration: 20, // Khởi đầu 20p
    categoryId: "",
  });

  // Lấy danh sách category để chọn
  const { data: categories = [] } = useQuery<ServiceCategory[]>({
    queryKey: ["adminCategories"],
    queryFn: () =>
      axiosInstance
        .get<
          APIResponse<ServiceCategory[]>
        >("/services/categories?includeInactive=true")
        .then((res) => res.data.data),
    enabled: isOpen,
  });

  useEffect(() => {
    if (service && isOpen) {
      setFormData({
        name: service.name,
        price: service.price,
        totalDuration: service.totalDuration,
        barberDuration: service.barberDuration,
        categoryId: service.categoryId,
      });
      setPreviewUrl(service.image || "");
    } else if (!service && isOpen) {
      setFormData({
        name: "",
        price: 50000,
        totalDuration: 20,
        barberDuration: 20,
        categoryId: "",
      });
      setPreviewUrl("");
      setImageFile(null);
    }
  }, [service, isOpen]);

  // Tạo mảng thời gian từ 5 - 180 phút, bước nhảy 5p
  const durationOptions = Array.from({ length: 36 }, (_, i) => (i + 1) * 5);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // VALIDATION TRƯỚC KHI GỬI
    if (!formData.categoryId) return toast.error("Vui lòng chọn danh mục!");
    if (!formData.name.trim())
      return toast.error("Tên dịch vụ không được để trống!");
    if (formData.price <= 0) return toast.error("Giá tiền không hợp lệ!");

    setLoading(true);
    const data = new FormData();
    // Gán dữ liệu cẩn thận vào FormData
    data.append("name", formData.name.trim());
    data.append("categoryId", formData.categoryId);
    data.append("price", formData.price.toString());
    data.append("totalDuration", formData.totalDuration.toString());
    data.append("barberDuration", formData.barberDuration.toString());

    if (imageFile) {
      data.append("image", imageFile);
    }

    try {
      if (service) {
        await axiosInstance.put(`/services/${service.id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await axiosInstance.post("/services", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      toast.success(service ? "Cập nhật thành công" : "Tạo thành công");
      queryClient.invalidateQueries({ queryKey: ["adminServices"] });
      onClose();
    } catch (error) {
      const err = error as AxiosError<ApiErrorResponse>;
      // Log lỗi chi tiết để bạn dễ debug
      console.error("Payload error:", err.response?.data);
      toast.error(err.response?.data?.message || "Lỗi khi lưu dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-md p-0 overflow-hidden outline-none">
        <div className="bg-orange p-5 flex items-center gap-4">
          <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
            <Scissors className="text-orange w-5 h-5" />
          </div>
          <DialogTitle className="text-xl font-black uppercase italic tracking-tighter text-black">
            {service ? "Cấu hình" : "Thêm"} Dịch vụ
          </DialogTitle>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Image Preview */}
          <div className="relative group w-full h-32 bg-zinc-900 border-2 border-dashed border-zinc-800 rounded-xl overflow-hidden flex flex-col items-center justify-center">
            {previewUrl ? (
              <img
                src={previewUrl}
                className="w-full h-full object-cover"
                alt="Preview"
              />
            ) : (
              <ImagePlus className="text-zinc-700 group-hover:text-orange transition-colors" />
            )}
            <input
              aria-label="2"
              type="file"
              className="absolute inset-0 opacity-0 cursor-pointer"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setImageFile(file);
                  setPreviewUrl(URL.createObjectURL(file));
                }
              }}
            />
          </div>

          <div className="space-y-4">
            <div>
              <Label className="text-[10px] font-bold uppercase text-zinc-500">
                Danh mục
              </Label>
              <Select
                value={formData.categoryId}
                onValueChange={(val) =>
                  setFormData({ ...formData, categoryId: val })
                }
              >
                <SelectTrigger className="bg-zinc-900 border-zinc-800 rounded-none h-11">
                  <SelectValue placeholder="Chọn..." />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-[10px] font-bold uppercase text-zinc-500">
                Tên dịch vụ
              </Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="bg-zinc-900 border-zinc-800 rounded-none h-11"
                required
              />
            </div>

            <div>
              <Label className="text-[10px] font-bold uppercase text-zinc-500">
                Giá tiền (VNĐ)
              </Label>
              <Input
                type="number"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: Number(e.target.value) })
                }
                className="bg-zinc-900 border-zinc-800 rounded-none h-11"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-[10px] font-bold uppercase text-zinc-500">
                  Tổng TG (phút)
                </Label>
                <Select
                  value={formData.totalDuration.toString()}
                  onValueChange={(v) =>
                    setFormData({ ...formData, totalDuration: Number(v) })
                  }
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-800 rounded-none h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-white h-48">
                    {durationOptions.map((m) => (
                      <SelectItem key={m} value={m.toString()}>
                        {m} phút
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase text-zinc-500">
                  Thợ làm (phút)
                </Label>
                <Select
                  value={formData.barberDuration.toString()}
                  onValueChange={(v) =>
                    setFormData({ ...formData, barberDuration: Number(v) })
                  }
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-800 rounded-none h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-white h-48">
                    {durationOptions.map((m) => (
                      <SelectItem key={m} value={m.toString()}>
                        {m} phút
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="flex-1 uppercase italic font-bold text-zinc-500"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange hover:bg-orange/80 text-black font-black uppercase italic rounded-none"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Xác nhận"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
export default ServiceFormModal;
