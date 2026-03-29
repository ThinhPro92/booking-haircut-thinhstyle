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
import { Camera, Loader2 } from "lucide-react";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import type { Staff } from "@/types";

interface EditStaffModalProps {
  staff: Staff | null;
  isOpen: boolean;
  onClose: () => void;
}

const EditStaffModal = ({ staff, isOpen, onClose }: EditStaffModalProps) => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (staff) {
      setName(staff.name);
      setPreviewUrl(staff.avatar || "");
    }
  }, [staff]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staff) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("name", name);
    if (imageFile) {
      formData.append("avatar", imageFile);
    }

    try {
      await axiosInstance.patch(`/admin/staffs/${staff.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Cập nhật thợ thành công!");
      queryClient.invalidateQueries({ queryKey: ["adminStaffs"] });
      onClose();
    } catch (error) {
      console.log(error);
      toast.error("Không thể cập nhật thông tin thợ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">
            Chỉnh sửa <span className="text-orange">Nhân sự</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative group">
              <div className="w-24 h-24 rounded-2xl border-2 border-zinc-800 overflow-hidden bg-zinc-900 shadow-xl group-hover:border-orange transition-all">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    className="w-full h-full object-cover"
                    alt="Preview"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-700">
                    <Camera className="w-8 h-8" />
                  </div>
                )}
              </div>
              <label className="absolute bottom-2 right-2 p-1.5 bg-orange text-black rounded-lg cursor-pointer hover:scale-110 transition-transform shadow-lg">
                <Camera className="w-4 h-4" />
                <input
                  aria-label="2"
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </label>
            </div>
            <p className="text-[10px] text-zinc-500 uppercase font-bold italic">
              Bấm để thay đổi ảnh đại diện
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-zinc-400">
                Tên hiển thị
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-zinc-900 border-zinc-800 focus:border-orange rounded-none h-12"
                placeholder="Nhập tên thợ..."
                required
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="flex-1 text-zinc-400 hover:text-white font-bold uppercase italic"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange hover:bg-orange/80 text-black font-black uppercase italic rounded-none"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Lưu thay đổi"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditStaffModal;
