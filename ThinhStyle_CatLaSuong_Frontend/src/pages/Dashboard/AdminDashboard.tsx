import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import socket from "@/lib/socket";
import { toast } from "sonner";
import type {
  APIResponse,
  ChartData,
  DashboardStats,
  ViolationSummary,
} from "@/types";
import { axiosInstance } from "@/lib/axios";
import ViolationDetailModal from "@/components/admin/ViolationDetailModal";

const AdminDashboard = () => {
  const queryClient = useQueryClient();
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
  const [range, setRange] = useState("month");
  // Stats tổng quan
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["adminStats", range], // Thêm range vào key để fetch lại khi đổi
    queryFn: () =>
      axiosInstance
        .get<APIResponse<DashboardStats>>(`/admin/dashboard?range=${range}`)
        .then((res) => res.data.data),
  });

  // Dữ liệu biểu đồ
  const { data: chartData, isLoading: chartLoading } = useQuery<ChartData>({
    queryKey: ["adminChartData"],
    queryFn: () =>
      axiosInstance
        .get<APIResponse<ChartData>>("/admin/chart-data")
        .then((res) => res.data.data),
  });

  // Danh sách khách hàng vi phạm
  const { data: violations = [], isLoading: violationLoading } = useQuery<
    ViolationSummary[]
  >({
    queryKey: ["violations"],
    queryFn: () =>
      axiosInstance
        .get<APIResponse<ViolationSummary[]>>("/admin/violations")
        .then((res) => res.data.data),
  });

  useEffect(() => {
    const handleBookingUpdate = () => {
      toast.info("Có cập nhật mới từ hệ thống");
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      queryClient.invalidateQueries({ queryKey: ["adminChartData"] });
    };

    socket.on("booking:updated", handleBookingUpdate);
    return () => {
      socket.off("booking:updated", handleBookingUpdate);
    };
  }, [queryClient]);

  if (statsLoading || chartLoading || violationLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4 text-orange">
        <div className="w-10 h-10 border-4 border-orange border-t-transparent rounded-full animate-spin" />
        <p className="font-black italic animate-pulse">
          ĐANG TẢI DỮ LIỆU HỆ THỐNG...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white py-10 px-4">
      <div className="container mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter">
            ADMIN <span className="text-orange">DASHBOARD</span>
          </h1>
          <p className="text-zinc-500 font-medium uppercase text-xs tracking-[0.3em] mt-2">
            Quản trị viên & Phân tích hệ thống Thinh Style
          </p>
        </motion.div>
        <div className="flex justify-end mb-4">
          <select
            aria-label="Chọn khoảng thời gian"
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="bg-zinc-900 border border-zinc-700 text-white text-xs p-2 rounded uppercase font-bold"
          >
            <option value="today">Hôm nay</option>
            <option value="week">Tuần này</option>
            <option value="month">Tháng này</option>
          </select>
        </div>
        {/* Thẻ chỉ số tổng quan */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            {
              label: "Tổng lịch hẹn",
              value: stats?.totalBookings || 0,
              desc: "Toàn bộ thời gian",
              color: "text-white",
            },
            {
              label: "Doanh thu",
              value: stats?.revenue
                ? `${stats.revenue.toLocaleString()}đ`
                : "0đ",
              desc: "Lịch đã hoàn thành",
              color: "text-orange",
            },
            {
              label: "Top Barber",
              value: stats?.topBarber?.name || "Chưa có hạng",
              desc: stats?.topBarber?.totalBookings
                ? `${stats.topBarber.totalBookings} lượt cắt`
                : "Chưa có lượt cắt",
              color: "text-white",
            },
            {
              label: "Dịch vụ hot",
              value: stats?.popularService?.name || "Chưa có dữ liệu",
              desc: stats?.popularService?.count
                ? `${stats.popularService.count} lượt đặt`
                : "Mời khách đặt lịch",
              color: "text-white",
            },
          ].map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="bg-zinc-900 border-zinc-800 hover:border-orange/40 transition-all duration-300">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    {item.label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className={`text-2xl font-black italic ${item.color}`}>
                    {item.value}
                  </p>
                  <p className="text-[10px] text-zinc-600 mt-1 uppercase font-bold">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Biểu đồ phân tích */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <Card className="bg-zinc-900 border-zinc-800 p-6">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-sm font-black uppercase text-orange italic">
                Số lịch hẹn (30 ngày gần nhất)
              </CardTitle>
            </CardHeader>
            <div className="h-80 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData?.dailyBookings || []}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#27272a"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    stroke="#71717a"
                    fontSize={10}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#71717a"
                    fontSize={10}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#09090b",
                      border: "1px solid #27272a",
                      borderRadius: "8px",
                    }}
                    cursor={{ fill: "#18181b" }}
                  />
                  <Bar dataKey="count" fill="#FF9900" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800 p-6">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-sm font-black uppercase text-orange italic">
                Doanh thu tháng
              </CardTitle>
            </CardHeader>
            <div className="h-80 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData?.monthlyRevenue || []}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#27272a"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    stroke="#71717a"
                    fontSize={10}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#71717a"
                    fontSize={10}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#09090b",
                      border: "1px solid #27272a",
                      borderRadius: "8px",
                    }}
                    cursor={{ fill: "#18181b" }}
                  />
                  <Bar dataKey="revenue" fill="#FF9900" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Danh sách vi phạm */}
        <Card className="bg-zinc-900 border-zinc-800 overflow-hidden">
          <CardHeader className="border-b border-zinc-800/50 p-6">
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg font-black italic uppercase">
                Cảnh báo vi phạm khách hàng
              </CardTitle>
              <Badge className="bg-orange text-black font-bold uppercase text-[10px]">
                Tự động cập nhật
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {violations.length === 0 ? (
              <div className="py-20 text-center text-zinc-600 uppercase font-black tracking-widest text-xs">
                Hệ thống chưa ghi nhận vi phạm mới
              </div>
            ) : (
              <div className="divide-y divide-zinc-800/50">
                {violations.map((v) => (
                  <div
                    key={v.customerId}
                    className="flex justify-between items-center p-4 hover:bg-zinc-800/50 transition cursor-pointer group"
                    onClick={() => setSelectedCustomer(v.customerId)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-black text-orange border border-orange/10">
                        {v.customerName?.charAt(0) || "U"}
                      </div>
                      <div>
                        <p className="font-bold text-zinc-200 group-hover:text-orange transition-colors">
                          {v.customerName || v.customerId.slice(0, 8)}
                        </p>
                        <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">
                          ID: {v.customerId.slice(-6)} • Vi phạm:{" "}
                          {v.violationCount} lần
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={v.isBlacklisted ? "destructive" : "outline"}
                      className="font-black uppercase text-[10px]"
                    >
                      {v.isBlacklisted ? "BLACKLISTED" : "WARNING"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <ViolationDetailModal
          customerId={selectedCustomer}
          open={!!selectedCustomer}
          onOpenChange={(open) => !open && setSelectedCustomer(null)}
        />
      </div>
    </div>
  );
};

export default AdminDashboard;
