import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import dayjs from "dayjs";
import type { Review, APIResponse } from "@/types";

const ReviewManagement = () => {
  const queryClient = useQueryClient();
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const { data: reviews } = useQuery({
    queryKey: ["adminReviews"],
    queryFn: () =>
      axiosInstance
        .get<APIResponse<Review[]>>("/reviews/all")
        .then((res) => res.data.data),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      axiosInstance.patch(`/reviews/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminReviews"] });
      toast.success("Đã cập nhật trạng thái review");
    },
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, reply }: { id: string; reply: string }) =>
      axiosInstance.post(`/reviews/${id}/reply`, { reply }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminReviews"] });
      setReplyingId(null);
      setReplyText("");
      toast.success("Đã gửi phản hồi");
    },
  });

  const getRatingBadge = (rating: string) => {
    switch (rating) {
      case "good":
        return (
          <Badge className="bg-green-500/20 text-green-500 border-none">
            5 ⭐ Rất tốt
          </Badge>
        );
      case "normal":
        return (
          <Badge className="bg-yellow-500/20 text-yellow-500 border-none">
            3 ⭐ Thường
          </Badge>
        );
      case "bad":
        return (
          <Badge className="bg-red-500/20 text-red-500 border-none">
            1 ⭐ Cần xử lý
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-black italic uppercase text-white">
          Quản lý <span className="text-orange">Review</span>
        </h1>
        <p className="text-zinc-500 text-sm">
          Quản lý đánh giá từ khách hàng và phản hồi khiếu nại.
        </p>
      </div>

      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-900/50">
            <TableRow className="border-zinc-900 hover:bg-transparent">
              <TableHead className="text-zinc-500 font-bold uppercase text-[10px]">
                Ngày
              </TableHead>
              <TableHead className="text-zinc-500 font-bold uppercase text-[10px]">
                Khách hàng
              </TableHead>
              <TableHead className="text-zinc-500 font-bold uppercase text-[10px]">
                Mức độ
              </TableHead>
              <TableHead className="text-zinc-500 font-bold uppercase text-[10px] w-1/3">
                Nội dung
              </TableHead>
              <TableHead className="text-zinc-500 font-bold uppercase text-[10px]">
                Trạng thái
              </TableHead>
              <TableHead className="text-zinc-500 font-bold uppercase text-[10px] text-right">
                Thao tác
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews?.map((review) => (
              <TableRow
                key={review.id}
                className="border-zinc-900 hover:bg-zinc-900/30 transition-colors"
              >
                <TableCell className="text-zinc-400 text-xs">
                  {dayjs(review.createdAt).format("DD/MM/YYYY")}
                </TableCell>
                <TableCell className="font-bold text-white text-sm">
                  {review.customerName || "Khách ẩn danh"}
                </TableCell>
                <TableCell>{getRatingBadge(review.rating)}</TableCell>
                <TableCell>
                  <p className="text-zinc-300 text-sm italic">
                    "{review.comment}"
                  </p>
                  {review.reply && (
                    <div className="mt-2 p-2 bg-orange/5 border-l-2 border-orange rounded text-[12px] text-orange italic">
                      Admin: {review.reply}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      review.status === "pending"
                        ? "border-yellow-500 text-yellow-500"
                        : review.status === "approved"
                          ? "border-green-500 text-green-500"
                          : "border-zinc-700 text-zinc-700"
                    }
                  >
                    {(review.status || "pending").toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  {/* CHỈ hiện nút Duyệt nếu đang Pending VÀ KHÔNG PHẢI là "good" */}
                  {review.status === "pending" && review.rating !== "good" && (
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 h-8 w-8 p-0"
                      onClick={() =>
                        updateStatusMutation.mutate({
                          id: review.id,
                          status: "approved",
                        })
                      }
                    >
                      <Check size={14} />
                    </Button>
                  )}

                  {/* Nút Reply: Cho phép phản hồi tất cả các loại để chăm sóc khách hàng */}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 w-8 p-0 text-zinc-400 hover:text-orange"
                    onClick={() => setReplyingId(review.id)}
                  >
                    <MessageCircle size={14} />
                  </Button>

                  {/* Nút Ẩn: Chỉ cho phép ẩn những review KHÔNG PHẢI "good" và chưa bị ẩn */}
                  {review.rating !== "good" && review.status !== "hidden" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0 text-zinc-400 hover:text-red-500"
                      onClick={() =>
                        updateStatusMutation.mutate({
                          id: review.id,
                          status: "hidden",
                        })
                      }
                    >
                      <X size={14} />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Modal/Dialog đơn giản để Reply */}
      {replyingId && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white uppercase italic">
              Phản hồi khách hàng
            </h3>
            <textarea
              className="w-full bg-black border border-zinc-800 rounded-xl p-4 text-sm text-zinc-300 focus:border-orange outline-none h-32"
              placeholder="Nhập lời nhắn gửi đến khách hàng..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                className="flex-1 bg-zinc-800 hover:bg-zinc-700"
                onClick={() => setReplyingId(null)}
              >
                Hủy
              </Button>
              <Button
                className="flex-1 bg-orange text-black font-bold"
                onClick={() =>
                  replyMutation.mutate({ id: replyingId, reply: replyText })
                }
                disabled={!replyText.trim()}
              >
                GỬI PHẢN HỒI
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewManagement;
