import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CalendarDays, Scissors, AlertCircle, User } from "lucide-react";
import type { Booking, APIResponse, Service, Staff } from "@/types";
import { STATUS_CONFIG } from "@/types";
import { cn } from "@/lib/utils";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";

interface BookingDetailModalProps {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRefresh: () => void;
}

const BookingDetailModal = ({
  booking,
  open,
  onOpenChange,
  onRefresh,
}: BookingDetailModalProps) => {
  const { data: staffList = [] } = useQuery<Staff[]>({
    queryKey: ["staffBookable"],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Staff[]>>("/staffs");
      return res.data.data;
    },
    enabled: open,
  });

  const { data: detailServices = [], isLoading: isLoadingServices } = useQuery<
    Service[]
  >({
    queryKey: ["bookingServices", booking?.id],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Service[]>>(
        `/bookings/${booking?.id}/services`,
      );
      return res.data.data;
    },
    enabled:
      !!booking && open && (!booking.services || booking.services.length === 0),
  });

  const cancelMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      await axiosInstance.post(`/bookings/${id}/cancel`, { reason });
    },
    onSuccess: () => {
      toast.success("Đã hủy lịch hẹn thành công");
      onRefresh();
      onOpenChange(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      const serverMessage = error.response?.data?.message;
      const defaultMessage = "Không thể hủy lịch hẹn lúc này";

      toast.error(serverMessage || defaultMessage, {
        duration: 5000,
      });
    },
  });

  const handleCancelClick = () => {
    const reason = window.prompt(
      "Vui lòng nhập lý do hủy lịch của bạn:",
      "Khách hàng tự hủy trên ứng dụng",
    );

    if (reason !== null) {
      if (!reason.trim()) {
        toast.error("Vui lòng nhập lý do hủy");
        return;
      }
      cancelMutation.mutate({ id: booking!.id, reason });
    }
  };

  if (!booking) return null;

  const displayStaffName =
    booking.staff?.name ||
    staffList.find((s) => s.id === booking.staffId)?.name ||
    "Thợ đã chọn";

  const services = booking.services?.length ? booking.services : detailServices;
  const totalPrice = services.reduce((sum, s) => sum + s.price, 0);

  // MỚI: Chỉ cần trạng thái cho phép là có thể hủy, nhưng sẽ bị phạt
  const canCancelStatus = ["pending", "confirmed"].includes(booking.status);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl border-t-orange/20 border-t-2">
        <DialogHeader>
          <div className="flex justify-between items-center mb-4">
            <Badge
              className={cn(
                "px-3 py-1 rounded-full text-[10px] uppercase font-bold border",
                STATUS_CONFIG[booking.status].color,
              )}
            >
              {STATUS_CONFIG[booking.status].label}
            </Badge>
            <span className="font-mono text-zinc-500 text-xs">
              #{booking.bookingCode}
            </span>
          </div>
          <DialogTitle className="text-2xl font-black italic uppercase text-orange tracking-tight">
            Chi tiết lịch hẹn
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto pr-2 scrollbar-hide">
          <div className="flex flex-col items-center justify-center bg-white p-5 rounded-[2.5rem] mx-auto w-fit mb-2 shadow-[0_0_25px_rgba(255,255,255,0.05)]">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${booking.bookingCode}&margin=0`}
              alt="Booking QR"
              className="w-36 h-36 object-contain"
            />
            <div className="mt-3 px-4 py-1 bg-zinc-100 rounded-full">
              <p className="text-black font-mono text-xs font-black tracking-widest">
                {booking.bookingCode}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
            <CalendarDays className="text-orange" size={20} />
            <div>
              <p className="text-zinc-500 text-[10px] uppercase font-bold">
                Thời gian
              </p>
              <p className="font-bold uppercase text-sm">
                {new Date(booking.startTime).toLocaleString("vi-VN", {
                  weekday: "long",
                  day: "2-digit",
                  month: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-center gap-3 bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
              <User className="text-orange" size={20} />
              <div>
                <p className="text-zinc-500 text-[10px] uppercase font-bold">
                  Barber
                </p>
                <p className="font-bold">{displayStaffName}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-orange font-bold text-xs uppercase px-1">
              <Scissors size={14} /> Dịch vụ
            </div>
            <div className="bg-zinc-900/40 p-5 rounded-[2rem] border border-zinc-800/50 space-y-4">
              <div className="space-y-3">
                {isLoadingServices ? (
                  <p className="text-center text-xs animate-pulse">
                    Đang tải dịch vụ...
                  </p>
                ) : services.length > 0 ? (
                  services.map((s) => (
                    <div
                      key={s.id}
                      className="flex justify-between items-center text-sm"
                    >
                      <span className="text-zinc-400">{s.name}</span>
                      <span className="font-mono text-zinc-200">
                        {s.price.toLocaleString()}đ
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-zinc-600 text-xs italic text-center">
                    Không có dữ liệu dịch vụ
                  </p>
                )}
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex justify-between items-center pt-1">
                <span className="text-orange italic font-black text-[10px]">
                  TỔNG CỘNG
                </span>
                <span className="text-white font-black text-2xl">
                  {totalPrice.toLocaleString()}đ
                </span>
              </div>
            </div>
          </div>

          {/* MỚI: Cảnh báo hủy luôn bị tính vi phạm */}
          {canCancelStatus && (
            <div className="p-4 rounded-2xl flex gap-3 border bg-red-500/5 border-red-500/20">
              <AlertCircle className="text-red-500" size={18} />
              <p className="text-[11px] text-zinc-400">
                Lưu ý: Mọi thao tác hủy lịch từ phía bạn đều được tính là 1 lần
                vi phạm. Quá 3 lần tài khoản sẽ bị khóa tự động.
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            {canCancelStatus && (
              <Button
                variant="outline"
                className="flex-1 h-14 rounded-2xl font-black hover:bg-red-600 transition-all border-red-500/50 text-red-500 hover:text-white"
                onClick={handleCancelClick}
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? "ĐANG HỦY..." : "HỦY LỊCH"}
              </Button>
            )}
            <Button
              className="h-14 flex-1 rounded-2xl font-black bg-zinc-800"
              onClick={() => onOpenChange(false)}
            >
              ĐÓNG
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookingDetailModal;
