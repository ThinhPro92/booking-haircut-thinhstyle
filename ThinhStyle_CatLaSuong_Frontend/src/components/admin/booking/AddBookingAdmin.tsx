import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import { useState } from "react";
import dayjs from "dayjs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { APIResponse, Staff, Service } from "@/types";

// Schema cần điều chỉnh serviceIds để khớp với form admin
const bookingSchema = z.object({
  customerName: z.string().min(2, "Tên khách hàng tối thiểu 2 ký tự"),
  customerPhone: z
    .string()
    .regex(
      /^(0|84)(3|5|7|8|9)([0-9]{8})$/,
      "Số điện thoại không hợp lệ (10 số, đầu 03, 05, 07, 08, 09)",
    ),
  staffId: z.string().min(1, "Vui lòng chọn Barber"),
  startTime: z.string().min(1, "Vui lòng chọn thời gian"),
  serviceIds: z.array(z.string()).min(1, "Chọn ít nhất 1 dịch vụ"),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

interface TimeSlot {
  time: string;
  dateTime: string;
  available: boolean;
}

export const AddBookingAdmin = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const queryClient = useQueryClient();
  const [selectedDay, setSelectedDay] = useState<string>(
    dayjs().format("YYYY-MM-DD"),
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    control,
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      serviceIds: [],
      startTime: "",
    },
  });

  // Theo dõi giá trị để fetch slots
  const watchStaffId = useWatch({ control, name: "staffId" });
  const watchServiceIds = useWatch({ control, name: "serviceIds" });
  const watchStartTime = useWatch({ control, name: "startTime" });

  // 1. Lấy danh sách thợ
  const { data: staffList = [] } = useQuery<Staff[]>({
    queryKey: ["staffs"],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Staff[]>>("/staffs");
      return res.data.data;
    },
  });

  // 2. Lấy danh sách dịch vụ (để admin chọn)
  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ["services-admin"],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Service[]>>("/services");
      return res.data.data;
    },
  });

  // 3. Lấy khung giờ trống (Giống hệt bên khách hàng)
  const { data: slots = [], isLoading: isLoadingSlots } = useQuery<TimeSlot[]>({
    queryKey: [
      "available-slots-admin",
      watchStaffId,
      watchServiceIds,
      selectedDay,
    ],
    queryFn: async () => {
      if (!watchStaffId || watchServiceIds.length === 0) return [];
      const res = await axiosInstance.get<APIResponse<TimeSlot[]>>(
        "/bookings/available-slots",
        {
          params: {
            staffId: watchStaffId,
            serviceIds: watchServiceIds.join(","),
            date: selectedDay,
          },
        },
      );
      return res.data.data;
    },
    enabled: !!watchStaffId && watchServiceIds.length > 0,
  });

  const createMutation = useMutation({
    mutationFn: (data: BookingFormValues) =>
      axiosInstance.post("/bookings", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
      toast.success("Tạo lịch thành công!");
      reset();
      onClose();
    },
    onError: () =>
      toast.error("Không thể tạo lịch. Trùng giờ hoặc lỗi hệ thống."),
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl font-black italic uppercase text-orange">
            Tạo Lịch <span className="text-white">Mới</span>
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((data) => createMutation.mutate(data))}
          className="space-y-6 pt-4"
        >
          {/* Thông tin khách hàng */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              {...register("customerName")}
              placeholder="Tên khách hàng"
              className="bg-zinc-900 border-zinc-800"
            />
            <div className="space-y-1">
              <Input
                {...register("customerPhone")}
                placeholder="Số điện thoại"
              />
              {errors.customerPhone && (
                <p className="text-[10px] text-red-500 font-bold">
                  {errors.customerPhone.message}
                </p>
              )}
            </div>
          </div>

          {/* Chọn Barber và Dịch vụ */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-500">
                Barber
              </label>
              <select
                {...register("staffId")}
                className="w-full bg-zinc-900 border-zinc-800 rounded-xl h-10 px-3 text-sm"
                onChange={(e) => {
                  setValue("staffId", e.target.value);
                  setValue("startTime", ""); // Reset giờ khi đổi thợ
                }}
              >
                <option value="">Chọn thợ...</option>
                {staffList.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-500">
                Dịch vụ (Giữ Ctrl để chọn nhiều)
              </label>
              <select
                aria-label="2"
                multiple
                className="w-full bg-zinc-900 border-zinc-800 rounded-xl h-24 px-3 py-2 text-sm"
                onChange={(e) => {
                  const values = Array.from(
                    e.target.selectedOptions,
                    (option) => option.value,
                  );
                  setValue("serviceIds", values);
                  setValue("startTime", "");
                }}
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.totalDuration}p)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <hr className="border-zinc-800" />

          {/* Chọn Ngày và Giờ */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black uppercase text-zinc-500">
                Chọn thời gian
              </label>
              <input
                aria-label="2"
                type="date"
                value={selectedDay}
                min={dayjs().format("YYYY-MM-DD")}
                onChange={(e) => {
                  setSelectedDay(e.target.value);
                  setValue("startTime", "");
                }}
                className="bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-xs"
              />
            </div>

            {watchStaffId && watchServiceIds.length > 0 ? (
              <div className="grid grid-cols-4 gap-2 bg-zinc-900/50 p-3 rounded-xl border border-zinc-800">
                {isLoadingSlots ? (
                  <p className="col-span-4 text-center text-[10px] animate-pulse">
                    Đang kiểm tra lịch trống...
                  </p>
                ) : slots.length > 0 ? (
                  slots.map((slot) => (
                    <button
                      key={slot.dateTime}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setValue("startTime", slot.dateTime)}
                      className={cn(
                        "py-2 rounded-lg text-xs font-bold border transition-all",
                        !slot.available
                          ? "opacity-10 cursor-not-allowed border-transparent"
                          : watchStartTime === slot.dateTime
                            ? "bg-orange text-black border-orange"
                            : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-orange",
                      )}
                    >
                      {slot.time}
                    </button>
                  ))
                ) : (
                  <p className="col-span-4 text-center text-[10px] text-zinc-500">
                    Không có lịch trống cho ngày này.
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-6 border-2 border-dashed border-zinc-800 rounded-xl">
                <p className="text-zinc-500 text-[10px] uppercase font-bold">
                  Vui lòng chọn thợ và dịch vụ trước
                </p>
              </div>
            )}
          </div>

          <Button
            disabled={createMutation.isPending || !watchStartTime}
            type="submit"
            className="w-full bg-orange text-black font-black uppercase italic h-12 rounded-xl"
          >
            {createMutation.isPending ? "Đang xử lý..." : "Xác nhận đặt lịch"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
