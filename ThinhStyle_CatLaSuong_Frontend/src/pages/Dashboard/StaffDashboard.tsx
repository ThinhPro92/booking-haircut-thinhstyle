import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton"; // Đã sửa path import
import {
  Clock,
  Phone,
  User as UserIcon,
  CheckCircle2,
  Scissors,
  QrCode,
  LayoutDashboard,
} from "lucide-react";
import { axiosInstance } from "@/lib/axios";
import socket from "@/lib/socket";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Booking, APIResponse } from "@/types";
import { STATUS_CONFIG } from "@/types";
import QRScannerModal from "@/components/booking/QRScannerModal";
import { AxiosError } from "axios";

interface BackendError {
  message: string;
}

const StaffDashboard = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<string>("all");
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);

  const { data: bookings = [], isLoading } = useQuery<Booking[]>({
    // Thêm activeTab vào đây để khi đổi Tab nó sẽ kích hoạt fetch mới
    queryKey: ["staffBookings", activeTab],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Booking[]>>(
        "/bookings/staff",
        {
          params: {
            // Nếu activeTab là 'all', không gửi status để backend lấy tất cả
            status: activeTab === "all" ? undefined : activeTab,
            limit: 50,
          },
        },
      );
      return res.data.data || [];
    },
    enabled: !!user,
  });

  useEffect(() => {
    socket.on("booking:updated", () => {
      queryClient.invalidateQueries({ queryKey: ["staffBookings"] });
    });
    return () => {
      socket.off("booking:updated");
    };
  }, [queryClient]);

  const executeAction = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: string }) => {
      return axiosInstance.post(`/bookings/${id}/${action}`);
    },
    onSuccess: (_, _variables) => {
      // Thêm dấu _ để fix lỗi unused variables
      queryClient.invalidateQueries({ queryKey: ["staffBookings"] });
      toast.success(`Thao tác thành công`);
    },
    onError: (error: AxiosError<BackendError>) => {
      toast.error(error.response?.data?.message || "Thao tác thất bại");
    },
  });

  const qrCheckInMutation = useMutation({
    mutationFn: async (qrCodeValue: string) => {
      // Sửa 'code' thành 'qrData' để khớp với Controller
      return axiosInstance.post("/bookings/check-in-qr", {
        qrData: qrCodeValue,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staffBookings"] });
      toast.success("Check-in thành công!");
      setIsQRModalOpen(false);
    },
    onError: (error: AxiosError<BackendError>) => {
      const message = error.response?.data?.message || "Mã QR không hợp lệ";
      toast.error(message);
    },
  });

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto max-w-5xl py-6 px-4">
        {/* Header gọn gàng hơn */}
        <header className="mb-6 flex flex-col md:flex-row justify-between items-center bg-zinc-900/40 p-5 rounded-3xl border border-zinc-800 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange flex items-center justify-center shadow-lg shadow-orange/20">
              <LayoutDashboard size={24} className="text-black" />
            </div>
            <div>
              <h1 className="text-xl font-black uppercase italic leading-tight">
                LỊCH <span className="text-orange">LÀM VIỆC</span>
              </h1>
              <p className="text-zinc-500 text-[10px] font-bold uppercase">
                {user?.name} • {new Date().toLocaleDateString("vi-VN")}
              </p>
            </div>
          </div>

          <Button
            onClick={() => setIsQRModalOpen(true)}
            className="w-full md:w-auto bg-orange hover:bg-white text-black font-black italic rounded-xl h-12 px-6 flex gap-2 transition-all active:scale-95"
          >
            <QrCode size={18} />
            QUÉT MÃ KHÁCH
          </Button>
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-zinc-900 border border-zinc-800 p-1 rounded-xl h-12 w-full flex mb-6">
            {[
              { v: "all", l: "Tất cả" },
              { v: "pending", l: "Chờ duyệt" },
              { v: "confirmed", l: "Sắp tới" },
              { v: "in_progress", l: "Đang làm" },
              { v: "completed", l: "Đã xong" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.v}
                value={tab.v}
                className="flex-1 rounded-lg font-black text-[9px] uppercase data-[state=active]:bg-orange data-[state=active]:text-black transition-all"
              >
                {tab.l}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="focus-visible:outline-none">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-28 w-full bg-zinc-900 rounded-2xl"
                  />
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-16 bg-zinc-900/10 border-2 border-dashed border-zinc-800 rounded-[2rem]">
                <Scissors size={32} className="mx-auto text-zinc-800 mb-3" />
                <p className="text-zinc-600 font-bold uppercase italic text-xs tracking-widest">
                  Không có lịch hẹn
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {bookings.map((booking) => (
                  <Card
                    key={booking.id}
                    className="bg-zinc-900 border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-600 transition-all"
                  >
                    <CardContent className="p-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* Cột 1: Khách hàng */}
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-orange">
                            <UserIcon size={18} />
                          </div>
                          <div>
                            <h3 className="text-sm font-black text-white italic uppercase">
                              {booking.customer?.name || "KHÁCH VÃNG LAI"}
                            </h3>
                            <a
                              href={`tel:${booking.customer?.phone}`}
                              className="flex items-center gap-1 text-orange font-bold text-[10px] mt-0.5"
                            >
                              <Phone size={10} />
                              {booking.customer?.phone || "N/A"}
                            </a>
                          </div>
                        </div>

                        {/* Cột 2: Dịch vụ & Giờ */}
                        <div className="flex-1 border-l border-zinc-800 pl-4">
                          <div className="flex items-center gap-2 mb-1">
                            <Clock size={12} className="text-zinc-500" />
                            <span className="text-xs font-black italic text-white">
                              {new Date(booking.startTime).toLocaleTimeString(
                                [],
                                { hour: "2-digit", minute: "2-digit" },
                              )}
                            </span>
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[8px] h-4 font-black uppercase border-none",
                                STATUS_CONFIG[booking.status]?.color ||
                                  "bg-zinc-700",
                              )}
                            >
                              {STATUS_CONFIG[booking.status]?.label}
                            </Badge>
                          </div>
                          <p className="text-zinc-400 text-[10px] font-medium italic">
                            Dịch vụ:{" "}
                            <span className="text-zinc-200">
                              {booking.services && booking.services.length > 0
                                ? booking.services.map((s) => s.name).join(", ")
                                : "Đang tải dịch vụ..."}
                            </span>
                          </p>
                        </div>

                        {/* Cột 3: Nút bấm */}
                        <div className="flex items-center gap-2">
                          {booking.status === "pending" && (
                            <Button
                              size="sm"
                              className="bg-white text-black font-black italic rounded-lg h-9 px-4 hover:bg-orange text-[10px]"
                              onClick={() =>
                                executeAction.mutate({
                                  id: booking.id,
                                  action: "confirm",
                                })
                              }
                            >
                              XÁC NHẬN
                            </Button>
                          )}
                          {booking.status === "confirmed" && (
                            <Button
                              size="sm"
                              className="bg-orange text-black font-black italic rounded-lg h-9 px-4 text-[10px]"
                              onClick={() =>
                                executeAction.mutate({
                                  id: booking.id,
                                  action: "check-in",
                                })
                              }
                            >
                              CHECK-IN
                            </Button>
                          )}
                          {booking.status === "in_progress" && (
                            <Button
                              size="sm"
                              className="bg-green-600 text-white font-black italic rounded-lg h-9 px-4 flex gap-2 text-[10px]"
                              onClick={() =>
                                executeAction.mutate({
                                  id: booking.id,
                                  action: "complete",
                                })
                              }
                            >
                              <CheckCircle2 size={12} /> XONG
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <QRScannerModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        onScanSuccess={(data) => qrCheckInMutation.mutate(data)}
      />
    </div>
  );
};

export default StaffDashboard;
