import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, User as UserIcon, CheckCircle2, Clock } from "lucide-react";
import dayjs from "dayjs";
import ReviewForm from "@/components/review/ReviewForm";
import type { Booking, Staff, APIResponse, ReviewRating } from "@/types";
import { useState } from "react";

const Review = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const [submitStatus, setSubmitStatus] = useState<{
    submitted: boolean;
    rating: ReviewRating | null;
  }>({ submitted: false, rating: null });

  const { data: booking, isLoading: isLoadingBooking } = useQuery<Booking>({
    queryKey: ["booking", bookingId],
    queryFn: () =>
      axiosInstance
        .get<APIResponse<Booking>>(`/bookings/${bookingId}`)
        .then((res) => res.data.data),
    enabled: !!bookingId,
  });

  const { data: staffList = [] } = useQuery<Staff[]>({
    queryKey: ["staffs"],
    queryFn: () =>
      axiosInstance
        .get<APIResponse<Staff[]>>("/staffs")
        .then((res) => res.data.data),
  });

  const displayStaffName =
    booking?.staff?.name ||
    staffList.find((s) => s.id === booking?.staffId)?.name ||
    "Barber đã chọn";

  if (isLoadingBooking)
    return (
      <div className="min-h-screen bg-black p-10 flex justify-center">
        <Skeleton className="h-[500px] w-full max-w-2xl bg-zinc-900 rounded-3xl" />
      </div>
    );

  if (!booking || booking.status !== "completed") {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-3xl font-black italic uppercase mb-4">
            Không thể đánh giá
          </h2>
          <Button
            onClick={() => navigate("/my-bookings")}
            className="mt-8 bg-orange text-black font-bold h-12 px-8 rounded-xl"
          >
            QUAY LẠI LỊCH HẸN
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="container mx-auto max-w-2xl"
      >
        <h1 className="text-4xl font-black italic uppercase text-center mb-8">
          Gửi <span className="text-orange">Feedback</span>
        </h1>

        <AnimatePresence mode="wait">
          {!submitStatus.submitted ? (
            <motion.div key="form-step" exit={{ opacity: 0, x: -20 }}>
              <Card className="bg-zinc-900 border-zinc-800 mb-8 rounded-2xl overflow-hidden">
                <CardHeader className="bg-orange/5 border-b border-zinc-800">
                  <CardTitle className="text-sm uppercase tracking-widest text-orange font-bold">
                    Thông tin lịch hẹn
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 text-zinc-400">
                    <Calendar size={18} className="text-orange" />
                    <div>
                      <p className="text-[10px] uppercase font-bold text-zinc-600">
                        Ngày giờ
                      </p>
                      <p className="text-sm font-bold text-white">
                        {dayjs(booking.startTime).format("HH:mm - DD/MM/YYYY")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-zinc-400">
                    <UserIcon size={18} className="text-orange" />
                    <div>
                      <p className="text-[10px] uppercase font-bold text-zinc-600">
                        Barber thực hiện
                      </p>
                      <p className="text-sm font-bold text-white uppercase">
                        {displayStaffName}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <ReviewForm
                bookingId={bookingId!}
                onSuccess={(rating) =>
                  setSubmitStatus({ submitted: true, rating })
                }
              />
            </motion.div>
          ) : (
            <motion.div
              key="success-step"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-zinc-900 border border-zinc-800 p-12 rounded-[2.5rem] text-center space-y-6"
            >
              <div className="w-20 h-20 bg-orange/20 rounded-full flex items-center justify-center mx-auto">
                {submitStatus.rating === "bad" ? (
                  <Clock className="text-orange" size={40} />
                ) : (
                  <CheckCircle2 className="text-orange" size={40} />
                )}
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-black uppercase italic italic tracking-tighter">
                  {submitStatus.rating === "bad"
                    ? "Chúng mình đã nhận được phản hồi"
                    : "Cảm ơn bạn đã đánh giá!"}
                </h2>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  {submitStatus.rating === "bad"
                    ? "Thịnh Style rất tiếc về trải nghiệm không tốt của bạn. Quản lý sẽ liên hệ với bạn trong vòng 24h tới để lắng nghe và giải quyết vấn đề này trực tiếp."
                    : "Đánh giá của bạn là động lực rất lớn để đội ngũ Barber hoàn thiện hơn mỗi ngày. Hẹn gặp lại bạn sớm nhất!"}
                </p>
              </div>

              <Button
                onClick={() => navigate("/my-bookings")}
                className="w-full bg-zinc-800 hover:bg-orange hover:text-black text-white font-bold h-12 rounded-xl transition-all"
              >
                QUAY LẠI LỊCH HẸN
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Review;
