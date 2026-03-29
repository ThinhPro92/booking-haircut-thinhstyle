import { useState, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { CheckCircle2, ChevronLeft, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { axiosInstance } from "@/lib/axios";
import {
  bookingSchema,
  type BookingFormValues,
} from "@/lib/validations/booking";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import type {
  Staff,
  Service,
  Booking,
  APIResponse,
  BookingFormData,
  ServiceCategory,
} from "@/types";

interface TimeSlot {
  time: string;
  dateTime: string;
  available: boolean;
}

interface APIErrorData {
  message?: string;
}

interface BookingSuccessResult {
  booking: Booking;
  qrCode: string; // Đây nên là một DataURL (base64) của ảnh QR
}

const BookingPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedDay, setSelectedDay] = useState<string>(
    dayjs().format("YYYY-MM-DD"),
  );
  const [bookingResult, setBookingResult] =
    useState<BookingSuccessResult | null>(null);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { staffId: "", serviceIds: [], startTime: "" },
  });

  const selectedStaffId = useWatch({ control: form.control, name: "staffId" });
  const selectedServiceIds = useWatch({
    control: form.control,
    name: "serviceIds",
  });
  const selectedStartTime = useWatch({
    control: form.control,
    name: "startTime",
  });

  const next7Days = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => dayjs().add(i, "day"));
  }, []);

  const { data: categories = [] } = useQuery({
    queryKey: ["publicCategories"],
    queryFn: () =>
      axiosInstance.get("/services/categories").then((res) => res.data.data),
  });
  const { data: myBookings = [] } = useQuery<Booking[]>({
    queryKey: ["myBookings"],
    queryFn: async () => {
      // Lưu ý: Endpoint này nên trả về danh sách lịch hẹn của User hiện tại
      const res = await axiosInstance.get("/bookings/my");
      return res.data.data;
    },
  });

  // Cập nhật Logic kiểm tra: Chặn nếu có bất kỳ lịch nào chưa kết thúc
  const activeBooking = myBookings.find((b) =>
    ["pending", "confirmed", "in_progress"].includes(b.status),
  );
  const hasActiveBooking = !!activeBooking;

  const { data: staffList = [] } = useQuery<Staff[]>({
    queryKey: ["staffBookable"],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Staff[]>>("/staffs");
      return res.data.data;
    },
  });

  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ["servicesActive"],
    queryFn: async () => {
      const res = await axiosInstance.get<APIResponse<Service[]>>("/services");
      return res.data.data;
    },
  });

  const { data: slots = [] } = useQuery<TimeSlot[]>({
    queryKey: [
      "available-slots",
      selectedStaffId,
      selectedServiceIds,
      selectedDay,
    ],
    queryFn: async () => {
      if (!selectedStaffId || selectedServiceIds.length === 0) return [];
      const res = await axiosInstance.get<APIResponse<TimeSlot[]>>(
        "/bookings/available-slots",
        {
          params: {
            staffId: selectedStaffId,
            serviceIds: selectedServiceIds.join(","),
            date: selectedDay,
          },
        },
      );
      return res.data.data;
    },
    enabled: !!selectedStaffId && selectedServiceIds.length > 0,
  });

  const createBookingMutation = useMutation({
    mutationFn: async (data: BookingFormData) => {
      const res = await axiosInstance.post<{ data: Booking; qrCode: string }>(
        "/bookings",
        data,
      );
      return res.data;
    },
    onSuccess: (res) => {
      if (res?.data) {
        setBookingResult({
          booking: res.data,
          qrCode: res.qrCode,
        });
        setStep(3);
        toast.success("Đặt lịch thành công!");
      }
    },
    onError: (err: AxiosError<APIErrorData>) => {
      const status = err.response?.status;
      const message = err.response?.data?.message;
      if (status === 409) {
        toast.error("Khung giờ này vừa có người đặt mất rồi!");
      } else if (status === 429) {
        toast.error("Hệ thống bận, vui lòng thử lại sau 30 giây.");
      } else {
        toast.error(message || "Không thể kết nối đến máy chủ");
      }
    },
  });
  const handleToggleService = (serviceId: string) => {
    const currentIds = form.getValues("serviceIds") || [];
    if (currentIds.includes(serviceId)) {
      // Nếu đã chọn thì bỏ chọn (trừ khi bạn muốn bắt buộc chọn ít nhất 1)
      form.setValue(
        "serviceIds",
        currentIds.filter((id) => id !== serviceId),
      );
    } else {
      // Nếu chưa chọn thì thêm vào mảng
      form.setValue("serviceIds", [...currentIds, serviceId]);
    }
  };
  const totalPrice = services
    .filter((s) => selectedServiceIds.includes(s.id))
    .reduce((sum, s) => sum + s.price, 0);

  const onSubmit = (data: BookingFormValues) => {
    if (hasActiveBooking) {
      toast.error("Bạn đang có một lịch hẹn chưa hoàn thành!", {
        description:
          "Vui lòng hoàn thành hoặc hủy lịch hiện tại trước khi đặt lịch mới.",
        action: {
          label: "Xem lịch",
          onClick: () => navigate("/my-bookings"),
        },
      });
      return;
    }
    createBookingMutation.mutate(data as BookingFormData);
  };
  if (hasActiveBooking) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <Card className="bg-zinc-900 border-orange/50 border max-w-md w-full p-8 text-center rounded-[2rem]">
          <div className="w-20 h-20 bg-orange/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Loader2 className="text-orange w-10 h-10 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black italic uppercase mb-4">
            Bạn đang có lịch hẹn!
          </h2>
          <p className="text-zinc-400 mb-8">
            Hệ thống quy định mỗi khách hàng chỉ được giữ{" "}
            <span className="text-orange font-bold">01 lịch hẹn</span> đang hoạt
            động. Vui lòng hoàn thành lịch cũ trước khi đặt lịch mới.
          </p>
          <div className="space-y-3">
            <Button
              onClick={() => navigate("/my-bookings")}
              className="w-full bg-orange hover:bg-orange/90 text-black font-black h-12 rounded-xl"
            >
              XEM LỊCH HIỆN TẠI
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate("/")}
              className="w-full text-zinc-500 hover:text-white"
            >
              QUAY LẠI TRANG CHỦ
            </Button>
          </div>
        </Card>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-black text-white py-10 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="flex justify-center gap-4 mb-10">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                "h-1 w-20 rounded-full transition-colors duration-500",
                step >= i ? "bg-orange" : "bg-zinc-800",
              )}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-white italic uppercase flex items-center gap-2">
                    <span className="text-orange">01.</span> Chọn thợ
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {staffList.map((staff) => (
                    <button
                      key={staff.id}
                      type="button"
                      onClick={() => {
                        form.setValue("staffId", staff.id);
                        setStep(2);
                      }}
                      className={cn(
                        "p-4 rounded-2xl border text-left transition-all flex items-center gap-4 group relative overflow-hidden",
                        selectedStaffId === staff.id
                          ? "border-orange bg-orange/10 shadow-[0_0_20px_rgba(251,146,60,0.1)]"
                          : "border-zinc-800 bg-zinc-950 hover:border-zinc-600",
                      )}
                    >
                      {/* Khung ảnh thợ */}
                      <div className="relative w-16 h-16 flex-shrink-0">
                        <div
                          className={cn(
                            "absolute inset-0 rounded-full border-2 transition-colors",
                            selectedStaffId === staff.id
                              ? "border-orange"
                              : "border-zinc-800 group-hover:border-zinc-500",
                          )}
                        />
                        <img
                          src={
                            staff.avatar ||
                            "https://api.dicebear.com/7.x/avataaars/svg?seed=" +
                              staff.name
                          }
                          alt={staff.name}
                          className="w-full h-full rounded-full object-cover p-1"
                        />
                        {selectedStaffId === staff.id && (
                          <div className="absolute -right-1 -bottom-1 bg-orange text-black rounded-full p-1 shadow-lg">
                            <CheckCircle2 size={12} strokeWidth={4} />
                          </div>
                        )}
                      </div>

                      {/* Thông tin thợ */}
                      <div className="flex-1">
                        <h3
                          className={cn(
                            "font-black text-lg italic uppercase leading-none mb-1 transition-colors",
                            selectedStaffId === staff.id
                              ? "text-orange"
                              : "text-white group-hover:text-orange",
                          )}
                        >
                          {staff.name}
                        </h3>
                        <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">
                          {staff.role || "Barber"}
                        </p>

                        {/* Badge nhỏ hiển thị trạng thái hoặc kinh nghiệm nếu cần */}
                        <div className="mt-2 flex gap-1">
                          <span className="text-[8px] bg-zinc-900 text-zinc-400 px-2 py-0.5 rounded-full border border-zinc-800 uppercase font-black">
                            Chuyên nghiệp
                          </span>
                        </div>
                      </div>

                      {/* Hiệu ứng tia sáng nhỏ khi hover (tùy chọn) */}
                      <div className="absolute top-0 -right-4 w-12 h-full bg-white/5 skew-x-[25deg] transition-transform duration-500 group-hover:-translate-x-40" />
                    </button>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader className="flex flex-row items-center gap-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setStep(1)}
                    className="text-white hover:bg-zinc-800"
                  >
                    <ChevronLeft />
                  </Button>
                  <CardTitle className="text-white italic uppercase">
                    <span className="text-orange">02.</span> Dịch vụ & Thời gian
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-8"
                    >
                      <FormField
                        control={form.control}
                        name="serviceIds"
                        render={() => (
                          // Bỏ 'field' vì ta dùng form.setValue trực tiếp
                          <FormItem>
                            <FormLabel className="text-orange font-bold uppercase">
                              Chọn dịch vụ (Có thể chọn nhiều)
                            </FormLabel>
                            <div className="space-y-10">
                              {categories.map((category: ServiceCategory) => {
                                // Loại bỏ (category as any), sử dụng category.id hoặc category._id tùy theo interface ServiceCategory
                                const catId = category.id;

                                const categoryServices = services.filter(
                                  (s) => String(s.categoryId) === String(catId),
                                );

                                if (categoryServices.length === 0) return null;

                                return (
                                  <div key={catId} className="space-y-4">
                                    {/* Tên danh mục màu cam nổi bật */}
                                    <div className="flex items-center gap-3">
                                      <h3 className="text-orange font-black italic uppercase tracking-tighter text-lg">
                                        {category.name}
                                      </h3>
                                      <div className="h-[1px] flex-1 bg-gradient-to-r from-orange/50 to-transparent" />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                      {categoryServices.map(
                                        (service: Service) => {
                                          const sId = service.id; // Sử dụng trực tiếp từ interface Service
                                          const isSelected =
                                            selectedServiceIds.includes(sId);

                                          return (
                                            <div
                                              key={sId}
                                              onClick={() =>
                                                handleToggleService(sId)
                                              }
                                              className={cn(
                                                "p-4 border-2 transition-all cursor-pointer flex justify-between items-center group relative overflow-hidden",
                                                isSelected
                                                  ? "border-orange bg-orange/5 shadow-[0_0_15px_rgba(255,165,0,0.1)]"
                                                  : "border-zinc-800 hover:border-orange/50 bg-zinc-900/30",
                                              )}
                                            >
                                              {/* Hiệu ứng vát góc nhẹ cho UI hiện đại hơn */}
                                              <div className="relative z-10">
                                                <p
                                                  className={cn(
                                                    "font-bold uppercase italic transition-colors leading-none mb-1",
                                                    isSelected
                                                      ? "text-orange"
                                                      : "text-zinc-200 group-hover:text-orange",
                                                  )}
                                                >
                                                  {service.name}
                                                </p>
                                                <p className="text-zinc-500 text-[11px] font-medium">
                                                  {service.price.toLocaleString()}
                                                  đ • {service.totalDuration}{" "}
                                                  Phút
                                                </p>
                                              </div>

                                              {isSelected && (
                                                <div className="bg-orange p-1 rounded-sm">
                                                  <CheckCircle2
                                                    size={14}
                                                    className="text-black"
                                                  />
                                                </div>
                                              )}
                                            </div>
                                          );
                                        },
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="space-y-4">
                        <div className="text-orange font-bold uppercase text-sm">
                          Chọn ngày & giờ
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                          {next7Days.map((date) => {
                            const dateStr = date.format("YYYY-MM-DD");
                            return (
                              <button
                                key={dateStr}
                                type="button"
                                onClick={() => {
                                  setSelectedDay(dateStr);
                                  form.setValue("startTime", "");
                                }}
                                className={cn(
                                  "flex-shrink-0 w-16 h-20 rounded-2xl border-2 flex flex-col items-center justify-center transition-all",
                                  selectedDay === dateStr
                                    ? "border-orange bg-orange text-black"
                                    : "border-zinc-800 text-zinc-500",
                                )}
                              >
                                <span className="text-[10px] font-bold">
                                  {date.format("ddd")}
                                </span>
                                <span className="text-xl font-black">
                                  {date.format("DD")}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                          <div className="grid grid-cols-4 gap-3">
                            {slots.map((slot) => (
                              <button
                                key={slot.dateTime}
                                type="button"
                                disabled={!slot.available}
                                onClick={() =>
                                  form.setValue("startTime", slot.dateTime)
                                }
                                className={cn(
                                  "py-3 rounded-xl font-bold text-sm border transition-all",
                                  !slot.available
                                    ? "opacity-20 cursor-not-allowed bg-transparent border-zinc-900"
                                    : selectedStartTime === slot.dateTime
                                      ? "bg-orange text-black border-orange"
                                      : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-600",
                                )}
                              >
                                {slot.time}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-zinc-800 flex justify-between items-center">
                        <div>
                          <p className="text-zinc-500 text-sm">Tổng cộng</p>
                          <p className="text-3xl font-black text-orange">
                            {totalPrice.toLocaleString()}đ
                          </p>
                        </div>
                        <Button
                          type="submit"
                          className="bg-orange hover:bg-orange/90 text-black font-black px-10 h-14 rounded-2xl"
                          disabled={
                            createBookingMutation.isPending ||
                            !selectedStartTime
                          }
                        >
                          {createBookingMutation.isPending ? (
                            <Loader2 className="animate-spin" />
                          ) : (
                            "XÁC NHẬN ĐẶT NGAY"
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {step === 3 && bookingResult && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex justify-center"
            >
              <Card className="bg-zinc-900 border-orange/30 border-2 max-w-sm w-full text-center p-6 rounded-[2rem]">
                <div className="w-16 h-16 bg-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="text-orange w-10 h-10" />
                </div>
                <CardTitle className="text-orange italic font-black text-2xl uppercase mb-6">
                  Thành công!
                </CardTitle>
                <div className="bg-white p-4 rounded-2xl inline-block mb-6 shadow-xl">
                  {bookingResult.qrCode ? (
                    <img
                      src={bookingResult.qrCode}
                      alt="QR Code"
                      className="w-[180px] h-[180px] object-contain"
                    />
                  ) : (
                    <div className="w-[180px] h-[180px] flex items-center justify-center text-zinc-400">
                      N/A
                    </div>
                  )}
                </div>
                <div className="mb-8">
                  <p className="text-zinc-500 text-xs uppercase mb-1">
                    Mã đặt lịch của bạn
                  </p>
                  <p className="text-3xl font-mono font-black text-white">
                    {bookingResult.booking.bookingCode}
                  </p>
                </div>
                <Button
                  onClick={() => (window.location.href = "/")}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold h-12 rounded-xl"
                >
                  VỀ TRANG CHỦ
                </Button>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default BookingPage;
