import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Star, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import { motion } from "framer-motion";
import type { ReviewRating } from "@/types";

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

const reviewSchema = z.object({
  rating: z
    .string("Vui lòng chọn mức độ hài lòng")
    .refine((val) => ["bad", "normal", "good"].includes(val), {
      message: "Mức độ đánh giá không hợp lệ",
    }),
  comment: z
    .string()
    .max(30, "Lời nhắn không được vượt quá 30 ký tự để đảm bảo thẩm mỹ")
    .min(5, "Bình luận ít nhất 5 ký tự để chúng mình cải thiện nhé")
    .optional()
    .or(z.literal("")),
});

// 2. Để Zod tự infer kiểu, không ép kiểu bằng 'as'
type ReviewFormData = z.infer<typeof reviewSchema>;

interface ReviewFormProps {
  bookingId: string;
  onSuccess?: (rating: ReviewRating) => void;
}

const ReviewForm = ({ bookingId, onSuccess }: ReviewFormProps) => {
  const form = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    mode: "onChange",
    defaultValues: {
      comment: "",
    },
  });
  const commentValue =
    useWatch({
      control: form.control,
      name: "comment",
    }) || "";
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (data: ReviewFormData) =>
      axiosInstance.post(`/reviews/${bookingId}`, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["myBookings"] });
      toast.success("Cảm ơn! Đánh giá đã được gửi.");
      if (onSuccess) {
        onSuccess(variables.rating as ReviewRating);
      }
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.message || "Gửi đánh giá thất bại!");
    },
  });

  const onSubmit = (data: ReviewFormData) => {
    mutation.mutate(data);
  };

  const ratingOptions: { value: ReviewRating; label: string; stars: number }[] =
    [
      { value: "bad", label: "Không hài lòng", stars: 1 },
      { value: "normal", label: "Bình thường", stars: 3 },
      { value: "good", label: "Rất hài lòng", stars: 5 },
    ];

  return (
    <div className="p-8 bg-zinc-900/50 border border-zinc-800 rounded-3xl shadow-2xl">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
          <FormField
            control={form.control}
            name="rating"
            render={({ field }) => (
              <FormItem className="space-y-6">
                <FormLabel className="text-zinc-500 uppercase text-[10px] font-black block text-center">
                  Mức độ hài lòng
                </FormLabel>
                <FormControl>
                  <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    {ratingOptions.map((opt) => {
                      const isActive = field.value === opt.value;
                      return (
                        <motion.button
                          key={opt.value}
                          type="button"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => field.onChange(opt.value)}
                          className={cn(
                            "relative flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all w-full md:w-32",
                            isActive
                              ? "border-orange bg-orange/10 shadow-[0_0_15px_rgba(255,102,0,0.15)]"
                              : "border-zinc-800 bg-black/40 hover:border-zinc-700",
                          )}
                        >
                          <div className="flex gap-[2px]">
                            {[...Array(opt.stars)].map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                className={cn(
                                  isActive
                                    ? "fill-orange text-orange"
                                    : "text-zinc-700",
                                )}
                              />
                            ))}
                          </div>
                          <span
                            className={cn(
                              "text-[11px] font-black uppercase italic transition-colors",
                              isActive ? "text-white" : "text-zinc-500",
                            )}
                          >
                            {opt.label}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </FormControl>
                <FormMessage className="text-center text-red-500 font-bold italic" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="comment"
            render={({ field }) => (
              <FormItem className="space-y-4">
                <div className="flex justify-between items-center">
                  <FormLabel className="flex items-center gap-2 text-zinc-500 uppercase text-[10px] font-black">
                    <MessageSquare size={14} className="text-orange" /> Lời nhắn
                    của bạn
                  </FormLabel>
                  <span
                    className={cn(
                      "text-[10px] font-bold",
                      commentValue.length > 30
                        ? "text-red-500"
                        : "text-zinc-600",
                    )}
                  >
                    {commentValue.length}/30
                  </span>
                </div>
                <FormControl>
                  <Textarea
                    {...field}
                    maxLength={31}
                    placeholder="Chia sẻ trải nghiệm của bạn (tối đa 30 ký tự)..."
                    className={cn(
                      "bg-black border-zinc-800 focus:border-orange/50 min-h-[100px] rounded-2xl p-4 text-zinc-300 resize-none transition-all",
                      commentValue.length > 30 &&
                        "border-red-500 focus:border-red-500",
                    )}
                  />
                </FormControl>
                <FormMessage className="text-red-500 font-bold italic text-[11px]" />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={mutation.isPending || !form.formState.isValid}
            className="w-full bg-orange hover:bg-orange/80 text-black font-black h-14 rounded-2xl uppercase italic tracking-tighter transition-all"
          >
            {mutation.isPending ? "ĐANG GỬI..." : "XÁC NHẬN ĐÁNH GIÁ"}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default ReviewForm;
