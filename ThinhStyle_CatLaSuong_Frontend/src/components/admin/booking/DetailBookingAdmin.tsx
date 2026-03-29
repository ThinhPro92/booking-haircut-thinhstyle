import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { STATUS_CONFIG } from "@/types";
import type { Booking, Staff, Service, APIResponse } from "@/types";
import { cn } from "@/lib/utils";
import { Scissors, User, CreditCard, Loader2 } from "lucide-react";

interface DetailBookingAdminProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DetailBookingAdmin = ({
  booking,
  isOpen,
  onClose,
}: DetailBookingAdminProps) => {
  // 1. Lấy danh sách thợ để map tên nếu cần
  const { data: staffList = [] } = useQuery<Staff[]>({
    queryKey: ["staffs"],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Staff[]>>("/staffs");
      return res.data.data;
    },
    enabled: isOpen,
  });

  // 2. Fetch chi tiết dịch vụ nếu booking truyền vào không có sẵn mảng services
  const { data: detailServices = [], isLoading: isLoadingServices } = useQuery<
    Service[]
  >({
    queryKey: ["bookingServicesAdmin", booking?.id],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Service[]>>(
        `/bookings/${booking?.id}/services`,
      );
      return res.data.data;
    },
    // Chỉ chạy khi Modal mở và booking hiện tại không có dữ liệu dịch vụ bên trong
    enabled:
      !!booking &&
      isOpen &&
      (!booking.services || booking.services.length === 0),
  });

  if (!booking) return null;

  // Logic hiển thị thợ
  const displayStaffName =
    booking.staff?.name ||
    staffList.find(
      (s) => s.id === booking.staffId || (s as any)._id === booking.staffId,
    )?.name ||
    "Tự động phân công";

  // Quyết định nguồn dữ liệu dịch vụ (ưu tiên dữ liệu có sẵn, nếu không thì dùng dữ liệu vừa fetch)
  const services = booking.services?.length ? booking.services : detailServices;

  // Tính tổng tiền dựa trên danh sách dịch vụ thực tế
  const totalPrice =
    services.reduce((sum, s) => sum + s.price, 0) || booking.totalPrice || 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-md overflow-hidden rounded-[2rem]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">
            Chi tiết <span className="text-orange">Lịch hẹn</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Mã lịch & Trạng thái */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800">
              <p className="text-[10px] text-zinc-500 font-black uppercase mb-1">
                Mã lịch
              </p>
              <p className="font-mono text-orange font-bold">
                #{booking.bookingCode}
              </p>
            </div>
            <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800">
              <p className="text-[10px] text-zinc-500 font-black uppercase mb-1">
                Trạng thái
              </p>
              <span
                className={cn(
                  "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                  STATUS_CONFIG[booking.status].color,
                )}
              >
                {STATUS_CONFIG[booking.status].label}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Thông tin khách & Thợ */}
            <div className="flex items-start gap-3">
              <div className="p-2 bg-zinc-900 rounded-lg">
                <User size={18} className="text-zinc-400" />
              </div>
              <div>
                <p className="text-[10px] text-zinc-500 uppercase font-black">
                  Khách hàng & Barber
                </p>
                <p className="text-sm font-bold uppercase">
                  {booking.customer?.name || "Khách vãng lai"}
                </p>
                <p className="text-xs text-orange italic">
                  Barber: {displayStaffName}
                </p>
              </div>
            </div>

            {/* Danh sách Dịch vụ */}
            <div className="flex items-start gap-3">
              <div className="p-2 bg-zinc-900 rounded-lg">
                <Scissors size={18} className="text-zinc-400" />
              </div>
              <div className="flex-1">
                <p className="text-[10px] text-zinc-500 uppercase font-black mb-2">
                  Dịch vụ đã chọn
                </p>

                <div className="space-y-2 bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/50">
                  {isLoadingServices ? (
                    <div className="flex items-center justify-center py-2 text-zinc-500 gap-2 text-xs">
                      <Loader2 size={14} className="animate-spin" /> Đang tải
                      dịch vụ...
                    </div>
                  ) : services.length > 0 ? (
                    services.map((s) => (
                      <div key={s.id} className="flex justify-between text-xs">
                        <span className="text-zinc-400">{s.name}</span>
                        <span className="font-mono font-bold text-zinc-200">
                          {s.price.toLocaleString()}đ
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-[10px] text-zinc-600 italic text-center">
                      Không có dữ liệu dịch vụ
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Tổng tiền */}
            <div className="flex items-start gap-3 border-t border-zinc-800 pt-4">
              <div className="p-2 bg-zinc-900 rounded-lg">
                <CreditCard size={18} className="text-orange" />
              </div>
              <div className="flex justify-between flex-1 items-center">
                <p className="text-sm font-black uppercase">Tổng thanh toán</p>
                <p className="text-2xl font-black text-orange italic">
                  {totalPrice.toLocaleString()}đ
                </p>
              </div>
            </div>
          </div>

          <Button
            className="w-full bg-zinc-800 hover:bg-orange hover:text-black text-white font-black uppercase italic rounded-xl h-12 transition-all"
            onClick={onClose}
          >
            Đóng chi tiết
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
