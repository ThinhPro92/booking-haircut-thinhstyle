import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/authStore";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { loginSchema } from "@/lib/validations/auth";

type LoginFormValues = z.infer<typeof loginSchema> & { otp?: string };

const Login = () => {
  const [loginMethod, setLoginMethod] = useState<"otp" | "password">("otp");
  const [step, setStep] = useState<1 | 2>(1);
  const navigate = useNavigate();
  const { login, sendOtp, verifyOtp, isLoading } = useAuthStore();

  const {
    register,
    handleSubmit,
    trigger,
    getValues, // Lấy giá trị trực tiếp để check OTP
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "DUMMY_PASSWORD", otp: "" },
    // Mẹo: Để pass qua validation của Zod khi dùng OTP, ta cho pass mặc định
  });

  const handleLogin = async (data: LoginFormValues) => {
    try {
      if (loginMethod === "password") {
        // Gửi đúng route Backend yêu cầu (Kiểm tra lại xem có phải là /login hay /auth/login)
        await login(data.identifier, data.password);
      } else {
        if (step === 1) {
          const isPhoneValid = await trigger("identifier");
          if (!isPhoneValid) return;

          await sendOtp(data.identifier, "login");
          setStep(2);
          return toast.info("Mã OTP đã được gửi");
        } else {
          const currentOtp = getValues("otp");
          if (!currentOtp || currentOtp.length < 6)
            return toast.warning("OTP không hợp lệ");
          await verifyOtp({
            phone: data.identifier,
            otp: currentOtp,
            action: "login",
          });
        }
      }
      toast.success("Đăng nhập thành công!");
      navigate("/");
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      // Nếu báo 404, nhắc nhở kiểm tra lại route API
      if (error.response?.status === 404) {
        toast.error("Lỗi hệ thống: Route API không tồn tại (404)");
      } else {
        toast.error(error.response?.data?.message || "Đăng nhập thất bại");
      }
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-zinc-900 rounded-2xl border border-orange/20 shadow-xl text-white">
      {/* Selector phương thức đăng nhập */}
      <div className="flex gap-4 mb-8 bg-zinc-800 p-1 rounded-lg">
        <button
          type="button"
          onClick={() => {
            setLoginMethod("otp");
            setStep(1);
          }}
          className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${loginMethod === "otp" ? "bg-orange text-black" : "text-zinc-400"}`}
        >
          MÃ OTP
        </button>
        <button
          type="button"
          onClick={() => setLoginMethod("password")}
          className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${loginMethod === "password" ? "bg-orange text-black" : "text-zinc-400"}`}
        >
          MẬT KHẨU
        </button>
      </div>

      <form onSubmit={handleSubmit(handleLogin)} className="space-y-5">
        <div className="space-y-1">
          <Input
            {...register("identifier")}
            placeholder={
              loginMethod === "otp"
                ? "Số điện thoại"
                : "Email hoặc Số điện thoại"
            }
            className="bg-zinc-800 border-zinc-700 h-12 text-white"
            disabled={step === 2}
          />
          {errors.identifier && (
            <p className="text-[10px] text-orange italic">
              {errors.identifier.message}
            </p>
          )}
        </div>

        {loginMethod === "password" && (
          <div className="space-y-1">
            <Input
              {...register("password")}
              type="password"
              placeholder="Mật khẩu"
              className="bg-zinc-800 border-zinc-700 h-12 text-white"
            />
            {errors.password && (
              <p className="text-[10px] text-orange italic">
                {errors.password.message}
              </p>
            )}
          </div>
        )}

        {/* Luôn render Input OTP nhưng ẩn đi nếu chưa đến bước 2 để tránh lỗi register */}
        <div
          className={
            loginMethod === "otp" && step === 2 ? "block space-y-1" : "hidden"
          }
        >
          <Input
            {...register("otp")}
            placeholder="Nhập 6 số OTP"
            className="bg-zinc-800 border-zinc-700 h-12 text-center text-xl tracking-[0.5em] font-mono text-orange"
            maxLength={6}
          />
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-orange hover:bg-orange/80 text-black font-black h-12 transition-all active:scale-95"
        >
          {isLoading
            ? "ĐANG XỬ LÝ..."
            : loginMethod === "otp" && step === 1
              ? "GỬI MÃ XÁC THỰC"
              : "ĐĂNG NHẬP"}
        </Button>
      </form>

      <div className="mt-8 pt-6 border-t border-zinc-800 text-center space-y-3">
        <p className="text-zinc-400 text-sm">
          Chưa có tài khoản?{" "}
          <Link to="/auth/register" className="text-orange font-bold">
            Đăng ký thành viên
          </Link>
        </p>
        <Link
          to="/auth/forgot"
          className="block text-xs text-zinc-500 hover:text-zinc-300"
        >
          Quên mật khẩu?
        </Link>
      </div>
    </div>
  );
};

export default Login;
