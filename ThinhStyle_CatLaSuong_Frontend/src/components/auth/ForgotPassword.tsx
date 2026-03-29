import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/authStore";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { AxiosError } from "axios";

// Định nghĩa cấu trúc dữ liệu form
interface ForgotPasswordForm {
  phone: string;
  otp: string;
  newPassword: string;
}

const ForgotPassword = () => {
  const [step, setStep] = useState<1 | 2>(1);
  const { sendOtp, verifyOtp, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit } = useForm<ForgotPasswordForm>({
    defaultValues: { phone: "", otp: "", newPassword: "" },
  });

  const onSubmit = async (data: ForgotPasswordForm) => {
    try {
      if (step === 1) {
        // Bước 1: Gửi OTP đến số điện thoại
        await sendOtp(data.phone, "reset_password");
        setStep(2);
        toast.info("Mã xác thực đã được gửi đến thiết bị của bạn");
      } else {
        // Bước 2: Xác thực OTP và cập nhật mật khẩu mới
        await verifyOtp({
          phone: data.phone,
          otp: data.otp,
          action: "reset_password",
          password: data.newPassword,
        });
        toast.success("Mật khẩu đã được cập nhật thành công!");
        navigate("/auth/login");
      }
    } catch (err) {
      // Ép kiểu lỗi từ Axios để lấy message từ Backend
      const error = err as AxiosError<{ message: string }>;
      toast.error(
        error.response?.data?.message || "Đã có lỗi xảy ra, vui lòng thử lại",
      );
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-zinc-900 rounded-2xl border border-orange/20 shadow-2xl">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-black text-orange italic uppercase tracking-tighter">
          Quên <span className="text-white">mật khẩu</span>
        </h2>
        <p className="text-zinc-500 text-xs mt-2 uppercase tracking-widest">
          Khôi phục quyền truy cập tài khoản
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1">
          <label className="text-[10px] text-zinc-500 ml-1 uppercase font-bold tracking-widest">
            Số điện thoại
          </label>
          <Input
            {...register("phone")}
            placeholder="Nhập số điện thoại đã đăng ký"
            className="bg-zinc-800 border-zinc-700 h-12 focus:border-orange transition-all"
            disabled={step === 2}
          />
        </div>

        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 ml-1 uppercase font-bold tracking-widest">
                Mã xác thực OTP
              </label>
              <Input
                {...register("otp")}
                placeholder="Nhập 6 số OTP"
                className="bg-zinc-800 border-zinc-700 h-12 text-center text-xl tracking-[0.5em] font-mono focus:border-orange"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 ml-1 uppercase font-bold tracking-widest">
                Mật khẩu mới
              </label>
              <Input
                {...register("newPassword")}
                type="password"
                placeholder="••••••••"
                className="bg-zinc-800 border-zinc-700 h-12 focus:border-orange"
              />
            </div>
          </motion.div>
        )}

        <Button
          disabled={isLoading}
          className="w-full bg-orange hover:bg-orange/80 text-black font-black h-12 mt-4 transition-transform active:scale-95"
        >
          {isLoading ? (
            <span className="flex items-center gap-2 animate-pulse">
              ĐANG XỬ LÝ...
            </span>
          ) : step === 1 ? (
            "GỬI MÃ XÁC THỰC"
          ) : (
            "CẬP NHẬT MẬT KHẨU"
          )}
        </Button>
      </form>

      <div className="mt-8 pt-6 border-t border-zinc-800 text-center">
        <Link
          to="/auth/login"
          className="text-zinc-500 text-xs hover:text-orange transition-colors flex items-center justify-center gap-2"
        >
          ← QUAY LẠI ĐĂNG NHẬP
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
