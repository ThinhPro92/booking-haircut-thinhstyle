import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CalendarDays,
  LayoutDashboard,
  Timer,
  CheckCheck,
  XCircle,
  Scissors,
} from "lucide-react";
import socket from "@/lib/socket";
import { toast } from "sonner";
import type { Booking, BookingStatus } from "@/types";
import { axiosInstance } from "@/lib/axios";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import BookingDetailModal from "@/components/booking/BookingDetailModal";
import { STATUS_CONFIG } from "@/types";

const MyBookings = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const { data, isLoading, refetch } = useQuery<Booking[]>({
    queryKey: ["myBookings"],
    queryFn: async () => {
      const res = await axiosInstance.get("/bookings/my");
      return res.data.data;
    },
  });

  const stats = useMemo(() => {
    if (!data) return { total: 0, pending: 0, completed: 0, cancelled: 0 };
    return {
      total: data.length,
      pending: data.filter((b) =>
        ["pending", "confirmed", "in_progress"].includes(b.status),
      ).length,
      completed: data.filter((b) => b.status === "completed").length,
      cancelled: data.filter((b) => b.status === "cancelled").length,
    };
  }, [data]);

  const filteredData = useMemo(() => {
    if (!data) return [];
    if (activeTab === "all") return data;
    return data.filter((b) => b.status === activeTab);
  }, [data, activeTab]);

  const statusTabs = [
    { value: "all", label: "Tất cả", icon: LayoutDashboard },
    { value: "pending", label: "Chờ", icon: Timer },
    { value: "confirmed", label: "Xác nhận", icon: CheckCheck },
    { value: "in_progress", label: "Đang làm", icon: Scissors },
    { value: "completed", label: "Xong", icon: CheckCheck },
    { value: "cancelled", label: "Hủy", icon: XCircle },
  ];

  useEffect(() => {
    socket.on("booking:updated", (payload) => {
      const statusLabel =
        STATUS_CONFIG[payload.status as BookingStatus]?.label || payload.status;
      toast.info(`Lịch hẹn ${payload.bookingCode} đã cập nhật: ${statusLabel}`);
      refetch();
    });

    return () => {
      socket.off("booking:updated");
    };
  }, [refetch]);

  return (
    <div className="min-h-screen bg-black text-white py-10 px-4">
      <div className="container mx-auto max-w-5xl">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-black text-center mb-10 italic uppercase"
        >
          LỊCH HẸN <span className="text-orange">CỦA TÔI</span>
        </motion.h1>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            {
              label: "Tổng lịch",
              count: stats.total,
              icon: CalendarDays,
              color: "text-orange",
              bg: "bg-orange/10",
            },
            {
              label: "Đang chờ",
              count: stats.pending,
              icon: Timer,
              color: "text-yellow-400",
              bg: "bg-yellow-400/10",
            },
            {
              label: "Hoàn thành",
              count: stats.completed,
              icon: CheckCheck,
              color: "text-green-400",
              bg: "bg-green-400/10",
            },
            {
              label: "Đã hủy",
              count: stats.cancelled,
              icon: XCircle,
              color: "text-red-400",
              bg: "bg-red-400/10",
            },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-[2rem] flex items-center gap-4"
            >
              <div
                className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center",
                  stat.bg,
                )}
              >
                <stat.icon className={stat.color} size={24} />
              </div>
              <div>
                <p className="text-zinc-500 text-xs font-bold uppercase">
                  {stat.label}
                </p>
                <p className="text-2xl font-black italic">{stat.count}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-8"
        >
          <TabsList className="bg-zinc-900/50 border border-zinc-800 p-1 rounded-2xl h-auto flex-wrap justify-start">
            {statusTabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="data-[state=active]:bg-orange data-[state=active]:text-black rounded-xl px-4 py-2 font-bold transition-all"
              >
                <tab.icon size={14} className="mr-2" />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Skeleton
                    key={i}
                    className="h-56 bg-zinc-900 border border-zinc-800 rounded-3xl"
                  />
                ))}
              </div>
            ) : filteredData.length === 0 ? (
              <div className="text-center py-20 bg-zinc-900/50 rounded-[2rem] border border-dashed border-zinc-800">
                <p className="text-xl text-zinc-500">
                  Bạn chưa có lịch hẹn nào ở trạng thái này.
                </p>
                <Button
                  asChild
                  className="mt-6 bg-orange hover:bg-orange/90 text-black font-black px-8 h-12 rounded-xl"
                >
                  <Link to="/booking">ĐẶT LỊCH NGAY</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredData.map((booking) => (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ y: -5 }}
                    onClick={() => setSelectedBooking(booking)}
                  >
                    <Card className="bg-zinc-900 border-zinc-800 hover:border-orange/50 transition-all cursor-pointer rounded-[2rem] overflow-hidden group">
                      <CardHeader className="pb-3 border-b border-zinc-800/50 mx-6 px-0 flex-row justify-between items-center space-y-0">
                        <div className="font-mono font-black text-xl text-orange">
                          #{booking.bookingCode}
                        </div>
                        <Badge
                          className={cn(
                            "px-3 py-1 rounded-full text-[10px] uppercase font-bold",
                            STATUS_CONFIG[booking.status].color,
                          )}
                        >
                          {STATUS_CONFIG[booking.status].label}
                        </Badge>
                      </CardHeader>
                      <CardContent className="p-6 space-y-4">
                        <div className="flex items-start gap-3">
                          <CalendarDays
                            size={18}
                            className="text-orange mt-0.5"
                          />
                          <div>
                            <p className="text-zinc-500 text-[10px] uppercase font-bold">
                              Ngày giờ
                            </p>
                            <p className="text-sm font-bold italic text-zinc-200">
                              {new Date(booking.startTime).toLocaleString(
                                "vi-VN",
                                {
                                  weekday: "short",
                                  day: "2-digit",
                                  month: "2-digit",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-zinc-800 text-zinc-400 group-hover:border-orange group-hover:text-orange transition-colors rounded-xl"
                            onClick={(e) => {
                              e.stopPropagation(); // Ngăn mở Modal chi tiết
                              setSelectedBooking(booking);
                            }}
                          >
                            CHI TIẾT
                          </Button>

                          {/* NÚT REVIEW CHỈ HIỆN KHI TRẠNG THÁI LÀ COMPLETED */}
                          {booking.status === "completed" &&
                            (booking.isReviewed ? (
                              <Button
                                disabled
                                size="sm"
                                className="bg-zinc-800 text-zinc-500 font-black rounded-xl cursor-not-allowed opacity-70"
                              >
                                ĐÃ ĐÁNH GIÁ
                              </Button>
                            ) : (
                              <Button
                                asChild
                                size="sm"
                                className="bg-orange hover:bg-orange/80 text-black font-black rounded-xl"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Link to={`/review/${booking.id}`}>
                                  ĐÁNH GIÁ
                                </Link>
                              </Button>
                            ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <BookingDetailModal
          booking={selectedBooking}
          open={!!selectedBooking}
          onOpenChange={(open) => !open && setSelectedBooking(null)}
          onRefresh={refetch}
        />
      </div>
    </div>
  );
};

export default MyBookings;
