import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import type { Staff, APIResponse } from "@/types";
import {
  UserCog,
  UserPlus,
  CalendarCheck,
  ShieldCheck,
  Power,
} from "lucide-react";
import { useState } from "react";
import AddStaffModal from "./staff/AddStaffModal";
import EditStaffModal from "./staff/EditStaffModal";
import StaffWorkingHoursModal from "./staff/StaffWorkingHoursModal";

const StaffManagement = () => {
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isWorkingHoursOpen, setIsWorkingHoursOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);

  const { data: staffs = [], isLoading } = useQuery<Staff[]>({
    queryKey: ["adminStaffs"],
    queryFn: () =>
      axiosInstance
        .get<APIResponse<Staff[]>>("/admin/staffs")
        .then((res) => res.data.data),
  });

  const updateStaffMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Staff> }) =>
      axiosInstance.patch(`/admin/staffs/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminStaffs"] });
    },
  });

  const toggleStatus = async (staff: Staff, field: keyof Staff) => {
    const newValue = !staff[field];

    // Sử dụng toast.promise để xử lý tập trung logic thông báo và lỗi từ Backend
    toast.promise(
      updateStaffMutation.mutateAsync({
        id: staff.id,
        data: { [field]: newValue },
      }),
      {
        loading: "Đang kiểm tra lịch hẹn và cập nhật...",
        success: "Hệ thống đã cập nhật trạng thái thợ!",
        error: (err: any) => {
          // Lấy message lỗi từ Backend ném về (ví dụ: "Không thể tạm dừng thợ vì đang có lịch...")
          return err.response?.data?.message || "Lỗi cập nhật trạng thái thợ";
        },
      },
    );
  };

  if (isLoading)
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-orange border-t-transparent rounded-full animate-spin"></div>
        <p className="text-orange font-black italic animate-pulse uppercase">
          Đang tải dữ liệu thợ...
        </p>
      </div>
    );

  return (
    <div className="p-6 bg-black min-h-screen text-white">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter flex items-center gap-4">
            <ShieldCheck className="w-12 h-12 text-orange" />
            Quản lý{" "}
            <span className="text-orange underline decoration-zinc-800 underline-offset-8">
              Nhân sự
            </span>
          </h1>
          <p className="text-zinc-500 text-xs uppercase tracking-[0.3em] mt-3 font-medium">
            Thiết lập quyền hạn & Trạng thái thợ cắt
          </p>
        </div>
        <Button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-orange hover:bg-orange/80 text-black font-black uppercase italic px-8 h-14 rounded-none shadow-[8px_8px_0px_rgba(251,146,60,0.2)] hover:translate-x-1 hover:translate-y-1 transition-all"
        >
          <UserPlus className="w-5 h-5 mr-2" /> Thêm thợ mới
        </Button>
      </div>

      <div className="bg-zinc-900/20 border border-zinc-800 rounded-2xl overflow-hidden backdrop-blur-md">
        <Table>
          <TableHeader className="bg-zinc-900/50 border-b border-zinc-800">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="text-zinc-500 font-black uppercase text-[11px] h-16">
                Barber Profile
              </TableHead>
              <TableHead className="text-zinc-500 font-black uppercase text-[11px]">
                Cấp bậc
              </TableHead>
              <TableHead className="text-zinc-500 font-black uppercase text-[11px] text-center">
                Nhận lịch App
              </TableHead>
              <TableHead className="text-zinc-500 font-black uppercase text-[11px] text-center">
                Trạng thái làm việc
              </TableHead>
              <TableHead className="text-right text-zinc-500 font-black uppercase text-[11px] pr-8">
                Thao tác
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {staffs.map((staff) => (
              <TableRow
                key={staff.id}
                className="border-zinc-800/50 hover:bg-zinc-800/20 transition-all group"
              >
                <TableCell className="py-5">
                  <div className="flex items-center gap-5">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-xl border-2 border-zinc-800 group-hover:border-orange overflow-hidden transition-all duration-500 rotate-3 group-hover:rotate-0 shadow-xl">
                        <img
                          src={
                            staff.avatar ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(staff.name)}&background=18181b&color=fb923c&bold=true`
                          }
                          alt={staff.name}
                          className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-500"
                        />
                      </div>
                      {staff.isActive && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-black animate-pulse" />
                      )}
                    </div>
                    <div>
                      <p className="text-lg font-black uppercase italic tracking-tight group-hover:text-orange transition-colors">
                        {staff.name}
                      </p>
                      <span className="text-[10px] font-mono text-zinc-600 bg-zinc-950 px-2 py-0.5 rounded italic">
                        #{staff.id.slice(-6).toUpperCase()}
                      </span>
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <Badge
                    className={`px-4 py-1 rounded-none skew-x-[-12deg] font-black italic ${staff.role === "barber" ? "bg-orange text-black" : "bg-zinc-800 text-zinc-400"}`}
                  >
                    {staff.role.toUpperCase()}
                  </Badge>
                </TableCell>

                <TableCell>
                  <div className="flex flex-col items-center gap-2">
                    <Switch
                      checked={staff.isBookable}
                      onCheckedChange={() => toggleStatus(staff, "isBookable")}
                      className="data-[state=checked]:bg-orange scale-125"
                    />
                    <span
                      className={`text-[9px] font-black uppercase tracking-tighter ${staff.isBookable ? "text-orange" : "text-zinc-600"}`}
                    >
                      {staff.isBookable ? "Online" : "Offline"}
                    </span>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex flex-col items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleStatus(staff, "isActive")}
                      className={`h-8 rounded-full border px-4 font-black text-[10px] uppercase transition-all ${staff.isActive ? "border-green-500/30 text-green-500 hover:bg-green-500 hover:text-black" : "border-red-500/30 text-red-500 hover:bg-red-500 hover:text-black"}`}
                    >
                      <Power className="w-3 h-3 mr-2" />
                      {staff.isActive ? "Đang hoạt động" : "Đang nghỉ"}
                    </Button>
                    {staff.isActive && (
                      <p className="text-[8px] text-zinc-600 font-bold uppercase tracking-tighter italic">
                        Ràng buộc lịch đặt
                      </p>
                    )}
                  </div>
                </TableCell>

                <TableCell className="text-right pr-8">
                  <div className="flex justify-end gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        setSelectedStaff(staff);
                        setIsWorkingHoursOpen(true);
                      }}
                      className="border-zinc-800 hover:border-orange hover:text-orange bg-transparent"
                    >
                      <CalendarCheck className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        setSelectedStaff(staff);
                        setIsEditModalOpen(true);
                      }}
                      className="border-zinc-800 hover:bg-white hover:text-black bg-transparent"
                    >
                      <UserCog className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AddStaffModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      {selectedStaff && (
        <>
          <EditStaffModal
            isOpen={isEditModalOpen}
            staff={selectedStaff}
            onClose={() => {
              setIsEditModalOpen(false);
              setSelectedStaff(null);
            }}
          />
          <StaffWorkingHoursModal
            isOpen={isWorkingHoursOpen}
            staff={selectedStaff}
            onClose={() => {
              setIsWorkingHoursOpen(false);
              setSelectedStaff(null);
            }}
          />
        </>
      )}
    </div>
  );
};

export default StaffManagement;
