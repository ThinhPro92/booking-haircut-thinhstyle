import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ListTree, Hash } from "lucide-react";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import type { ServiceCategory } from "@/types";

interface CategoryFormModalProps {
  category: ServiceCategory | null;
  isOpen: boolean;
  onClose: () => void;
}

const CategoryFormModal = ({
  category,
  isOpen,
  onClose,
}: CategoryFormModalProps) => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [orderIndex, setOrderIndex] = useState(0);

  useEffect(() => {
    if (category && isOpen) {
      setName(category.name);
      setOrderIndex(category.orderIndex || 0);
    } else {
      setName("");
      setOrderIndex(0);
    }
  }, [category, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = { name, orderIndex };
      if (category) {
        await axiosInstance.put(`/services/categories/${category.id}`, payload);
        toast.success("Đã cập nhật danh mục!");
      } else {
        await axiosInstance.post("/services/categories", payload);
        toast.success("Đã tạo danh mục mới!");
      }
      queryClient.invalidateQueries({ queryKey: ["adminCategories"] });
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Lỗi xử lý dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-sm p-0 overflow-hidden border-none shadow-2xl">
        <div className="bg-orange p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center text-orange shadow-lg">
            <ListTree size={24} />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase italic text-black leading-none">
              {category ? "Sửa" : "Thêm"} <br />
              <span className="opacity-60 text-sm tracking-widest">
                Danh mục dịch vụ
              </span>
            </DialogTitle>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 bg-zinc-950">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">
                Tên danh mục
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-zinc-900 border-zinc-800 focus:border-orange rounded-none h-12 font-bold uppercase"
                placeholder="VD: CẮT TÓC & TẠO KIỂU"
                required
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest flex items-center gap-1">
                <Hash size={10} /> Thứ tự hiển thị
              </Label>
              <Input
                type="number"
                value={orderIndex}
                onChange={(e) => setOrderIndex(parseInt(e.target.value))}
                className="bg-zinc-900 border-zinc-800 focus:border-orange rounded-none h-12 font-bold"
                required
              />
              <p className="text-[8px] text-zinc-600 font-bold italic uppercase">
                Số càng nhỏ sẽ được ưu tiên đứng đầu menu
              </p>
            </div>
          </div>

          <Button
            disabled={loading}
            className="w-full bg-orange hover:bg-orange/80 text-black font-black uppercase italic rounded-none h-14 text-lg shadow-lg"
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : category ? (
              "Cập nhật ngay"
            ) : (
              "Tạo danh mục"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CategoryFormModal;
