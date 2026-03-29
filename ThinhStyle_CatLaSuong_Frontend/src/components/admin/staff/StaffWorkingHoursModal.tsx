import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { axiosInstance } from "@/lib/axios";
import { toast } from "sonner";
import { Loader2, Clock, CalendarDays, CheckCircle2 } from "lucide-react";
import type { Staff } from "@/types";
import { AxiosError } from "axios";

interface StaffWorkingHoursModalProps {
  staff: Staff | null;
  isOpen: boolean;
  onClose: () => void;
}

const DAYS_OF_WEEK = [
  { value: 1, label: "Thứ Hai" },
  { value: 2, label: "Thứ Ba" },
  { value: 3, label: "Thứ Tư" },
  { value: 4, label: "Thứ Năm" },
  { value: 5, label: "Thứ Sáu" },
  { value: 6, label: "Thứ Bảy" },
  { value: 0, label: "Chủ Nhật" },
];

const StaffWorkingHoursModal = ({
  staff,
  isOpen,
  onClose,
}: StaffWorkingHoursModalProps) => {
  const [loading, setLoading] = useState(false);
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");
  const [applyAllWeek, setApplyAllWeek] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staff) return;

    setLoading(true);
    try {
      if (applyAllWeek) {
        // Gửi 7 request song song cho cả tuần
        const promises = DAYS_OF_WEEK.map((day) =>
          axiosInstance.post("/admin/staff-working-hours", {
            staffId: staff.id,
            dayOfWeek: day.value,
            startTime,
            endTime,
            isDayOff: false,
          }),
        );
        await Promise.all(promises);
        toast.success(`Đã cập nhật lịch cả tuần cho ${staff.name}`);
      } else {
        await axiosInstance.post("/admin/staff-working-hours", {
          staffId: staff.id,
          dayOfWeek,
          startTime,
          endTime,
          isDayOff: false,
        });
        toast.success(
          `Đã cập nhật lịch Thứ ${dayOfWeek === 0 ? "CN" : dayOfWeek + 1} cho ${staff.name}`,
        );
      }
      onClose();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const msg = err.response?.data?.message || "Không thể lưu lịch làm việc";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-md p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="p-6 bg-zinc-900/50 border-b border-zinc-800">
          <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter flex items-center gap-3">
            <CalendarDays className="text-orange w-6 h-6" />
            Thiết lập <span className="text-orange">Lịch trực</span>
          </DialogTitle>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest mt-1">
            Barber: {staff?.name}
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-4">
            {/* Toggle Áp dụng cả tuần */}
            <div
              onClick={() => setApplyAllWeek(!applyAllWeek)}
              className={`p-4 border-2 cursor-pointer transition-all flex items-center justify-between ${
                applyAllWeek
                  ? "border-orange bg-orange/5"
                  : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700"
              }`}
            >
              <div>
                <p className="font-black italic uppercase text-sm">
                  Áp dụng cho cả tuần
                </p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-tighter">
                  Thứ 2 đến Chủ Nhật
                </p>
              </div>
              <CheckCircle2
                className={`w-6 h-6 ${applyAllWeek ? "text-orange" : "text-zinc-800"}`}
              />
            </div>

            {/* Chọn thứ trong tuần (Ẩn nếu chọn cả tuần) */}
            {!applyAllWeek && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                <Label className="text-[10px] font-black uppercase text-zinc-500 tracking-wider">
                  Chọn ngày cụ thể
                </Label>
                <select
                  title="Chọn ngày trong tuần"
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(Number(e.target.value))}
                  className="w-full bg-zinc-900 border border-zinc-800 text-white h-12 px-4 outline-none focus:border-orange transition-colors font-bold italic"
                >
                  {DAYS_OF_WEEK.map((day) => (
                    <option key={day.value} value={day.value}>
                      {day.label.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Chọn giờ */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-zinc-500 tracking-wider flex items-center gap-2">
                  <Clock className="w-3 h-3" /> Bắt đầu
                </Label>
                <input
                  title="Giờ bắt đầu làm việc"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-white h-12 px-4 outline-none focus:border-orange transition-colors font-mono font-bold"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-zinc-500 tracking-wider flex items-center gap-2">
                  <Clock className="w-3 h-3" /> Kết thúc
                </Label>
                <input
                  title="Giờ kết thúc làm việc"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-white h-12 px-4 outline-none focus:border-orange transition-colors font-mono font-bold"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="flex-1 text-zinc-500 hover:text-white font-bold uppercase italic rounded-none h-12"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange hover:bg-orange/80 text-black font-black uppercase italic rounded-none h-12 shadow-[4px_4px_0px_rgba(251,146,60,0.2)] active:translate-x-0.5 active:translate-y-0.5 transition-all"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "Xác nhận lịch"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default StaffWorkingHoursModal;
