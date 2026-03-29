import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { axiosInstance } from "@/lib/axios";
import type { ViolationDetail, APIResponse, ViolationLog } from "@/types";

interface ViolationDetailModalProps {
  customerId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ViolationDetailModal = ({
  customerId,
  open,
  onOpenChange,
}: ViolationDetailModalProps) => {
  const queryClient = useQueryClient();

  const { data: details, isLoading } = useQuery<ViolationDetail>({
    queryKey: ["violationDetail", customerId],
    queryFn: () =>
      axiosInstance
        .get<
          APIResponse<ViolationDetail>
        >(`/admin/customers/${customerId}/violations`)
        .then((res) => res.data.data),
    enabled: !!customerId,
  });

  const blacklistMutation = useMutation({
    mutationFn: ({
      reason,
      isBlacklist,
    }: {
      reason: string;
      isBlacklist: boolean;
    }) =>
      axiosInstance.post(`/admin/customers/${customerId}/blacklist`, {
        reason,
        isBlacklist, // <--- Quan trọng: Phải gửi cái này lên
      }),
    onSuccess: (_, variables) => {
      toast.success(
        variables.isBlacklist ? "Đã chặn khách hàng" : "Đã khôi phục hoạt động",
      );
      // Refetch cả danh sách lẫn chi tiết để cập nhật Badge ngay lập tức
      queryClient.invalidateQueries({ queryKey: ["violations"] });
      queryClient.invalidateQueries({
        queryKey: ["violationDetail", customerId],
      });
      // Không cần đóng modal ngay để admin thấy trạng thái thay đổi
    },
  });

  if (!customerId) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-950 border-orange/20 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black text-orange italic uppercase">
            Hồ sơ vi phạm
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="py-10 text-center animate-pulse text-zinc-500 uppercase font-bold">
            Đang truy xuất dữ liệu...
          </div>
        ) : (
          <div className="space-y-6 mt-6">
            <div className="grid grid-cols-2 gap-6 bg-zinc-900 p-4 rounded-lg border border-zinc-800">
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">
                  Tỉ lệ vi phạm
                </p>
                <p className="text-4xl font-black text-white italic">
                  {details?.violationCount || 0}{" "}
                  <span className="text-sm font-normal text-zinc-600">LẦN</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">
                  Trạng thái hiện tại
                </p>
                <Badge
                  variant={details?.isBlacklisted ? "destructive" : "secondary"}
                  className="mt-2 font-black"
                >
                  {details?.isBlacklisted
                    ? "BỊ CẤM (BLACKLIST)"
                    : "ĐANG HOẠT ĐỘNG"}
                </Badge>
              </div>
            </div>

            {details?.blacklistReason && (
              <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-lg">
                <p className="text-[10px] uppercase font-bold text-red-500 mb-1">
                  Lý do khóa tài khoản
                </p>
                <p className="text-sm text-zinc-300 italic">
                  "{details.blacklistReason}"
                </p>
              </div>
            )}

            <div>
              <p className="text-sm font-black uppercase text-orange mb-4 italic tracking-widest">
                Lịch sử ghi nhận
              </p>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                {details?.logs?.map((log: ViolationLog) => (
                  <div
                    key={log.id}
                    className="p-3 bg-zinc-900/50 border border-zinc-800 rounded-md hover:border-zinc-700 transition"
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-black uppercase text-zinc-400">
                        {log.type === "no_show"
                          ? "Vắng mặt không báo"
                          : "Vi phạm quy định"}
                      </span>
                      <span className="text-[10px] text-zinc-600 font-mono">
                        {new Date(log.createdAt).toLocaleString("vi-VN")}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
                      {log.reason}
                    </p>
                    {log.bookingId && (
                      <p className="text-[10px] text-orange/50 mt-1 font-mono uppercase">
                        Mã lịch: #{log.bookingId.slice(-8)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
              {details?.isBlacklisted ? (
                <Button
                  variant="outline"
                  onClick={() =>
                    blacklistMutation.mutate({
                      reason: "Khôi phục bởi Admin",
                      isBlacklist: false,
                    })
                  }
                  disabled={blacklistMutation.isPending}
                  className="border-green-600 text-green-600 hover:bg-green-600/10 font-black uppercase italic"
                >
                  Khôi phục hoạt động
                </Button>
              ) : (
                <Button
                  variant="destructive"
                  onClick={() =>
                    blacklistMutation.mutate({
                      reason: "Vi phạm hệ thống nhiều lần",
                      isBlacklist: true,
                    })
                  }
                  disabled={blacklistMutation.isPending}
                  className="font-black uppercase italic"
                >
                  Trục xuất (Blacklist)
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ViolationDetailModal;
