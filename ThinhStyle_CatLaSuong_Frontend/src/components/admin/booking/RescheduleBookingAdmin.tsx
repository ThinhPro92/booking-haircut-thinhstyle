import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Booking, Staff, APIResponse } from "@/types";
import dayjs from "dayjs";
import { AxiosError } from "axios";

interface ReschedulePayload {
  startTime: string;
  staffId: string;
  reason: string;
}

interface RescheduleBookingAdminProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RescheduleBookingAdmin = ({
  booking,
  isOpen,
  onClose,
}: RescheduleBookingAdminProps) => {
  const queryClient = useQueryClient();

  // 1. Lấy danh sách thợ trước để dùng cho việc hiển thị tên thợ hiện tại
  const { data: staffList = [] } = useQuery<Staff[]>({
    queryKey: ["staffs"],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Staff[]>>("/staffs");
      return res.data.data;
    },
  });

  // 2. State
  const [newTime, setNewTime] = useState<string>(
    booking ? dayjs(booking.startTime).format("YYYY-MM-DDTHH:mm") : "",
  );
  // Đảm bảo lấy staffId từ booking làm mặc định
  const [newStaffId, setNewStaffId] = useState<string>(booking?.staffId || "");
  const [reason, setReason] = useState<string>("");

  // Tìm tên thợ hiện tại để hiển thị ở "Lịch hiện tại"
  const currentStaffName =
    booking?.staff?.name ||
    staffList.find(
      (s) => s.id === booking?.staffId || (s as any)._id === booking?.staffId,
    )?.name ||
    "Chưa xác định";

  const updateMutation = useMutation({
    mutationFn: (data: ReschedulePayload) =>
      axiosInstance.patch(`/bookings/${booking?.id}`, data),
    onSuccess: () => {
      // Quan trọng: Phải invalidate đúng key để table ở file cha load lại dữ liệu mới
      queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
      toast.success("Đã cập nhật lịch hẹn và thợ mới");
      onClose();
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast.error(error.response?.data?.message || "Lỗi khi cập nhật lịch");
    },
  });

  const handleUpdate = () => {
    if (!newTime) return toast.error("Vui lòng chọn thời gian mới");
    if (!newStaffId) return toast.error("Vui lòng chọn Barber");
    if (!reason.trim()) return toast.error("Vui lòng nhập lý do thay đổi");
    console.log("Dữ liệu gửi đi:", {
      startTime: newTime,
      staffId: newStaffId,
      reason: reason.trim(),
    });

    updateMutation.mutate({
      startTime: newTime,
      staffId: newStaffId,
      reason: reason.trim(),
    });
  };

  if (!booking) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black italic uppercase">
            Đổi <span className="text-orange">Lịch/Barber</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          <div className="p-4 bg-orange/10 border border-orange/20 rounded-2xl">
            <p className="text-[10px] font-black text-orange uppercase">
              Lịch hiện tại
            </p>
            <p className="text-sm font-bold">
              {booking.bookingCode} - {booking.customer?.name}
            </p>
            <p className="text-[10px] text-zinc-400 italic">
              {dayjs(booking.startTime).format("HH:mm DD/MM/YYYY")} - Thợ:{" "}
              <span className="text-white font-bold">{currentStaffName}</span>
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-500">
                Thời gian mới
              </label>
              <input
                type="datetime-local"
                value={newTime}
                className="w-full bg-zinc-900 border-zinc-800 rounded-xl h-12 px-4 text-white outline-none focus:border-orange transition-all"
                onChange={(e) => setNewTime(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-500">
                Barber mới
              </label>
              <select
                value={newStaffId}
                onChange={(e) => setNewStaffId(e.target.value)}
                className="w-full bg-zinc-900 border-zinc-800 rounded-xl h-12 px-4 text-white outline-none focus:border-orange transition-all"
              >
                {staffList.map((staff: any) => {
                  // Ép lấy ID chuẩn nhất (thường là _id trong MongoDB)
                  const sId = staff._id || staff.id;
                  return (
                    <option key={sId} value={sId}>
                      {staff.name}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-500">
                Lý do thay đổi *
              </label>
              <textarea
                placeholder="Nhập lý do thay đổi lịch..."
                className="w-full bg-zinc-900 border-zinc-800 rounded-xl p-4 text-sm text-white outline-none min-h-[100px] focus:border-orange transition-all resize-none"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 rounded-xl h-12 uppercase font-black"
              onClick={onClose}
            >
              Hủy
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={updateMutation.isPending}
              className="flex-1 bg-orange text-black rounded-xl h-12 uppercase font-black italic shadow-[4px_4px_0px_white]"
            >
              {updateMutation.isPending ? "Đang xử lý..." : "Cập nhật"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
