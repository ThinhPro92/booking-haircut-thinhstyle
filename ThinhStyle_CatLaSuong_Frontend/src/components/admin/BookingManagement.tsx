import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { motion } from "framer-motion";
import {
  Scissors,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Phone,
  Search,
  Plus,
  Eye,
  CalendarDays,
  CheckCircle2,
  Play,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import dayjs from "dayjs";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import {
  STATUS_CONFIG,
  type Booking,
  type BookingStatus,
  type Staff,
  type APIResponse,
} from "@/types";

import { DetailBookingAdmin } from "./booking/DetailBookingAdmin";
import { AddBookingAdmin } from "./booking/AddBookingAdmin";
import { RescheduleBookingAdmin } from "./booking/RescheduleBookingAdmin";
import { AxiosError } from "axios";

interface RawBookingResponse extends Omit<Booking, "id"> {
  _id?: string;
  id: string;
}

interface FetchBookingsResponse {
  bookings: Booking[];
  total: number;
}

const BookingManagement = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState<number>(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const itemsPerPage = 10; // Hằng số cho phân trang

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [rescheduleBooking, setRescheduleBooking] = useState<Booking | null>(
    null,
  );

  const { data: staffList = [] } = useQuery<Staff[]>({
    queryKey: ["staffs"],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Staff[]>>("/staffs");
      return res.data.data;
    },
  });

  const { data, isLoading } = useQuery<FetchBookingsResponse>({
    queryKey: ["admin-bookings", page, statusFilter, searchTerm],
    queryFn: async () => {
      // TÍNH TOÁN SKIP: (Trang hiện tại - 1) * số lượng mỗi trang
      const skip = (page - 1) * itemsPerPage;

      const res = await axiosInstance.get("/bookings/admin/all", {
        params: {
          skip: skip, // Gửi skip thay vì page
          limit: itemsPerPage,
          status: statusFilter === "all" ? "" : statusFilter,
          search: searchTerm,
        },
      });

      const responseData = res.data?.data || res.data;
      const bookingsArray: RawBookingResponse[] = Array.isArray(responseData)
        ? responseData
        : responseData.bookings || [];

      const mappedBookings: Booking[] = bookingsArray.map((b) => ({
        ...b,
        id: b._id || b.id,
        status: b.status as BookingStatus,
        services: b.services || [],
        totalPrice: b.totalPrice || 0,
      }));

      return {
        bookings: mappedBookings,
        total:
          typeof responseData.total === "number"
            ? responseData.total
            : mappedBookings.length,
      };
    },
  });

  const totalPages = Math.ceil((data?.total || 0) / itemsPerPage);

  const executeActionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      reason,
    }: {
      id: string;
      action: string;
      reason?: string;
    }) => {
      // Nếu là cancel, gửi kèm reason trong body
      if (action === "cancel") {
        return axiosInstance.post(`/bookings/${id}/cancel`, { reason });
      }
      return axiosInstance.post(`/bookings/${id}/${action}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });

      const actionName = variables.action === "cancel" ? "Hủy" : "Cập nhật";
      toast.success(`${actionName} lịch hẹn thành công`);
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast.error(error.response?.data?.message || "Thao tác thất bại");
    },
  });

  return (
    <div className="p-8 space-y-8 bg-black min-h-screen text-white">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="h-1 w-8 bg-orange"></div>
            <p className="text-[10px] font-black text-orange uppercase tracking-[0.3em]">
              Reservation Pro
            </p>
          </div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter">
            Lịch{" "}
            <span className="text-orange underline underline-offset-8 decoration-zinc-800">
              Hẹn Khách
            </span>
          </h1>
        </div>
        <Button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-orange hover:bg-orange/80 text-black font-black uppercase italic h-12 rounded-none shadow-[4px_4px_0px_white]"
        >
          <Plus className="mr-2" size={20} /> Tạo lịch mới
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center justify-between bg-zinc-900/50 p-4 border border-zinc-800 rounded-2xl">
        <div className="relative w-96">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            size={18}
          />
          <Input
            placeholder="Tìm tên, số điện thoại, mã..."
            className="bg-zinc-950 border-zinc-800 pl-10 h-11 rounded-xl font-bold"
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setSearchTerm(e.target.value);
              setPage(1); // Reset page khi tìm kiếm
            }}
          />
        </div>
        <div className="flex gap-2">
          {[
            "all",
            "pending",
            "confirmed",
            "in_progress",
            "completed",
            "cancelled",
            "no-show",
          ].map((s) => (
            <Button
              key={s}
              onClick={() => {
                setStatusFilter(s);
                setPage(1);
              }}
              className={cn(
                "h-9 px-4 rounded-xl border-zinc-800 text-[10px] font-black uppercase transition-all",
                statusFilter === s
                  ? "bg-orange text-black"
                  : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800",
              )}
            >
              {s === "all" ? "Tất cả" : s.replace("_", " ").replace("-", " ")}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-zinc-900/20 border border-zinc-800 rounded-[2rem] overflow-hidden backdrop-blur-md">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-zinc-900/80 border-b border-zinc-800 text-left">
              <th className="p-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                Mã/Khách hàng
              </th>
              <th className="p-6 text-[10px] font-black text-zinc-500 uppercase text-center">
                Dịch vụ & Barber
              </th>
              <th className="p-6 text-[10px] font-black text-zinc-500 uppercase text-center">
                Thời gian
              </th>
              <th className="p-6 text-[10px] font-black text-zinc-500 uppercase text-center">
                Trạng thái
              </th>
              <th className="p-6 text-[10px] font-black text-zinc-500 uppercase text-right">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/30">
            {isLoading ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-24 text-center animate-pulse text-zinc-500 font-black uppercase"
                >
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : (
              data?.bookings?.map((booking) => {
                // ĐÃ CẬP NHẬT: Thêm "no-show" vào danh sách trạng thái khóa
                const isFinalized = [
                  "completed",
                  "cancelled",
                  "no_show",
                ].includes(booking.status);
                const isPendingOrConfirmed = ["pending", "confirmed"].includes(
                  booking.status,
                );
                const isInProgress = booking.status === "in_progress";

                return (
                  <motion.tr
                    key={booking.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-zinc-800/30 group transition-colors"
                  >
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="text-xs font-mono text-orange font-bold bg-orange/10 px-2 py-1 rounded">
                          #{booking.bookingCode}
                        </div>
                        <div>
                          <p className="font-black text-sm uppercase italic text-white group-hover:text-orange transition-colors">
                            {booking.customer?.name || "Khách vãng lai"}
                          </p>
                          <p className="text-[10px] text-zinc-500 font-bold flex items-center gap-1 mt-1">
                            <Phone size={10} />{" "}
                            {booking.customer?.phone || "N/A"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span className="text-xs font-black uppercase text-zinc-300 flex items-center gap-1">
                          <Scissors size={12} className="text-orange" />
                          {booking.services?.length > 0
                            ? booking.services.map((s) => s.name).join(", ")
                            : "Dịch vụ"}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-bold mt-1 uppercase">
                          Thợ:{" "}
                          {booking.staff?.name ||
                            staffList.find((s) => s.id === booking.staffId)
                              ?.name ||
                            "Tự động"}
                        </span>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-2 inline-block min-w-[100px]">
                        <p className="text-orange font-black text-sm mb-1">
                          {dayjs(booking.startTime).format("HH:mm")}
                        </p>
                        <p className="text-[9px] text-zinc-500 font-bold uppercase">
                          {dayjs(booking.startTime).format("DD/MM/YYYY")}
                        </p>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <span
                        className={cn(
                          "px-4 py-1.5 rounded-full text-[9px] font-black uppercase border",
                          STATUS_CONFIG[booking.status]?.color ||
                            "border-zinc-500 text-zinc-500",
                        )}
                      >
                        {STATUS_CONFIG[booking.status]?.label || booking.status}
                      </span>
                    </td>
                    <td className="p-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="border-zinc-800 bg-zinc-900 hover:text-orange hover:border-orange transition-all"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          <Eye size={16} />
                        </Button>

                        {/* Dropdown bị ẩn nếu isFinalized (gồm no-show) */}
                        {!isFinalized && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                className="h-10 w-10 text-zinc-500 hover:text-white"
                              >
                                <MoreVertical size={20} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="bg-zinc-900 border-zinc-800 text-white w-48 p-2 rounded-xl shadow-2xl"
                            >
                              {isPendingOrConfirmed && (
                                <>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      setRescheduleBooking(booking)
                                    }
                                    className="font-bold uppercase text-[10px] p-3 rounded-lg focus:bg-orange focus:text-black cursor-pointer mb-1"
                                  >
                                    <CalendarDays size={14} className="mr-2" />{" "}
                                    Đổi lịch / Thợ
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator className="bg-zinc-800" />
                                </>
                              )}

                              {booking.status === "pending" && (
                                <DropdownMenuItem
                                  onClick={() =>
                                    executeActionMutation.mutate({
                                      id: booking.id,
                                      action: "confirm",
                                    })
                                  }
                                  className="font-bold uppercase text-[10px] p-3 rounded-lg text-blue-400 focus:bg-blue-500 focus:text-white cursor-pointer"
                                >
                                  <UserCheck size={14} className="mr-2" /> Xác
                                  nhận lịch
                                </DropdownMenuItem>
                              )}

                              {booking.status === "confirmed" && (
                                <DropdownMenuItem
                                  onClick={() =>
                                    executeActionMutation.mutate({
                                      id: booking.id,
                                      action: "check-in",
                                    })
                                  }
                                  className="font-bold uppercase text-[10px] p-3 rounded-lg text-orange focus:bg-orange focus:text-black cursor-pointer"
                                >
                                  <Play size={14} className="mr-2" /> Khách
                                  Check-in
                                </DropdownMenuItem>
                              )}

                              {isInProgress && (
                                <DropdownMenuItem
                                  onClick={() =>
                                    executeActionMutation.mutate({
                                      id: booking.id,
                                      action: "complete",
                                    })
                                  }
                                  className="font-bold uppercase text-[10px] p-3 rounded-lg text-green-500 focus:bg-green-600 focus:text-white cursor-pointer"
                                >
                                  <CheckCircle2 size={14} className="mr-2" />{" "}
                                  Hoàn thành
                                </DropdownMenuItem>
                              )}

                              {isPendingOrConfirmed && (
                                <DropdownMenuItem
                                  onClick={() => {
                                    const reason = prompt(
                                      "Nhập lý do hủy lịch này:",
                                    );
                                    if (reason === null) return; // Khách nhấn Cancel ở prompt
                                    if (!reason.trim()) {
                                      toast.error("Vui lòng nhập lý do hủy");
                                      return;
                                    }

                                    executeActionMutation.mutate({
                                      id: booking.id,
                                      action: "cancel",
                                      reason: reason,
                                    });
                                  }}
                                  className="font-bold uppercase text-[10px] p-3 rounded-lg text-red-500 focus:bg-red-600 focus:text-white cursor-pointer mt-1"
                                >
                                  <XCircle size={14} className="mr-2" /> Hủy bỏ
                                  lịch
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination - ĐÃ CẬP NHẬT: Hiển thị số trang và sửa logic disable */}
      <div className="flex items-center justify-between px-4">
        <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">
          Hiển thị {data?.bookings?.length || 0} trên {data?.total || 0} lịch
        </p>

        <div className="flex items-center gap-4">
          <span className="text-[10px] font-black text-zinc-400 uppercase">
            Trang {page} / {totalPages || 1}
          </span>
          <div className="flex gap-2">
            <Button
              disabled={page === 1 || isLoading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="bg-zinc-900 border-zinc-800 rounded-xl hover:bg-orange transition-all disabled:opacity-50"
            >
              <ChevronLeft size={20} />
            </Button>
            <Button
              disabled={page >= totalPages || isLoading}
              onClick={() => setPage((p) => p + 1)}
              className="bg-zinc-900 border-zinc-800 rounded-xl hover:bg-orange transition-all disabled:opacity-50"
            >
              <ChevronRight size={20} />
            </Button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <DetailBookingAdmin
        booking={selectedBooking}
        isOpen={!!selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />
      <AddBookingAdmin
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
      <RescheduleBookingAdmin
        key={rescheduleBooking?.id || "new"}
        booking={rescheduleBooking}
        isOpen={!!rescheduleBooking}
        onClose={() => setRescheduleBooking(null)}
      />
    </div>
  );
};

export default BookingManagement;
