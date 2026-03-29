// src/pages/Auth/Register.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { useNavigate, Link } from "react-router-dom";
import { registerSchema } from "@/lib/validations/auth";
import { AxiosError } from "axios";

// Định nghĩa Type từ Schema để sạch code
type RegisterFormValues = z.infer<typeof registerSchema>;

const Register = () => {
  const [step, setStep] = useState<1 | 2>(1);
  const { sendOtp, verifyOtp } = useAuthStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { phone: "", name: "", email: "", otp: "" },
    mode: "onChange", // Validate ngay khi người dùng gõ để tăng trải nghiệm
  });

  // Bước 1: Chỉ validate Phone và Name trước khi gửi OTP
  const handleRequestOtp = async () => {
    const isStep1Valid = await trigger(["phone", "name", "email"]);
    if (isStep1Valid) {
      try {
        const phone = getValues("phone");
        await sendOtp(phone, "register");
        setStep(2);
        toast.info("Mã OTP đã được gửi! Kiểm tra terminal Backend.");
      } catch (err) {
        const error = err as AxiosError<{ message: string }>;
        toast.error(error.response?.data?.message || "Không thể gửi mã OTP");
      }
    } else {
      toast.warning("Vui lòng điền đúng thông tin yêu cầu");
    }
  };

  // Bước 2: Xác nhận tất cả thông tin
  const onConfirm = async (data: RegisterFormValues) => {
    try {
      await verifyOtp({
        phone: data.phone,
        otp: data.otp,
        action: "register",
        name: data.name,
        email: data.email,
      });
      toast.success("Đăng ký thành công! Chào mừng bạn.");
      navigate("/");
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      toast.error(
        error.response?.data?.message || "Mã xác thực không chính xác",
      );
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-zinc-900 rounded-2xl border border-orange/20 shadow-2xl">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-black text-orange italic tracking-tighter">
          ĐĂNG KÝ <span className="text-white">THÀNH VIÊN</span>
        </h2>
        <p className="text-zinc-500 text-sm mt-2">
          Trải nghiệm dịch vụ cắt tóc đẳng cấp
        </p>
      </div>

      <form
        onSubmit={
          step === 1
            ? (e) => {
                e.preventDefault();
                handleRequestOtp();
              }
            : handleSubmit(onConfirm)
        }
        className="space-y-5"
      >
        {step === 1 ? (
          <>
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 ml-1">
                Số điện thoại *
              </label>
              <Input
                {...register("phone")}
                placeholder="Ví dụ: 0912345678"
                className={`bg-zinc-800 border-zinc-700 h-12 focus:border-orange transition-all ${errors.phone ? "border-orange/50" : ""}`}
              />
              {errors.phone && (
                <p className="text-[10px] text-orange italic">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 ml-1">Họ và tên *</label>
              <Input
                {...register("name")}
                placeholder="Nhập tên của bạn"
                className={`bg-zinc-800 border-zinc-700 h-12 focus:border-orange transition-all ${errors.name ? "border-orange/50" : ""}`}
              />
              {errors.name && (
                <p className="text-[10px] text-orange italic">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 ml-1">
                Email (Không bắt buộc)
              </label>
              <Input
                {...register("email")}
                placeholder="email@example.com"
                className="bg-zinc-800 border-zinc-700 h-12 focus:border-orange"
              />
              {errors.email && (
                <p className="text-[10px] text-orange italic">
                  {errors.email.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-orange hover:bg-orange/80 text-black font-black h-12 mt-4 tracking-widest transition-transform active:scale-95"
            >
              {isSubmitting ? "ĐANG GỬI..." : "NHẬN MÃ OTP"}
            </Button>
          </>
        ) : (
          <>
            <div className="text-center bg-zinc-800/50 py-4 rounded-xl border border-zinc-800 mb-6">
              <p className="text-xs text-zinc-400 uppercase tracking-widest">
                Mã xác thực gửi đến
              </p>
              <p className="text-white font-bold text-lg">
                {getValues("phone")}
              </p>
            </div>

            <div className="space-y-2">
              <Input
                {...register("otp")}
                autoFocus
                placeholder="------"
                className="bg-zinc-800 border-zinc-700 h-16 text-center text-3xl font-mono tracking-[0.7rem] focus:border-orange text-orange"
              />
              {errors.otp && (
                <p className="text-xs text-orange text-center">
                  {errors.otp.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-orange text-black font-black h-12 shadow-[0_0_15px_rgba(255,165,0,0.3)]"
            >
              {isSubmitting ? "ĐANG XÁC THỰC..." : "XÁC NHẬN ĐĂNG KÝ"}
            </Button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-zinc-500 text-xs hover:text-white transition-colors py-2"
            >
              ← Thay đổi thông tin đăng ký
            </button>
          </>
        )}
      </form>

      <div className="mt-8 pt-6 border-t border-zinc-800 text-center">
        <p className="text-zinc-400 text-sm">
          Đã là thành viên?{" "}
          <Link
            to="/auth/login"
            className="text-orange font-bold hover:underline underline-offset-4"
          >
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
