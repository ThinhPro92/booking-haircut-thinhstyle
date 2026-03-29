import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "@/stores/authStore";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import axios from "axios";

const changePasswordSchema = z
  .object({
    newPassword: z.string().min(8, "Mật khẩu mới phải từ 8 ký tự"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

const ChangePassword = () => {
  const navigate = useNavigate();
  const { user, updateFirstPassword, isLoading } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (data: ChangePasswordForm) => {
    try {
      // Sử dụng hàm từ store để cập nhật
      await updateFirstPassword(data.newPassword);

      toast.success("Đổi mật khẩu thành công! Chào mừng bạn.");

      // Sau khi đổi xong, flag mustChangePassword đã thành false trong store
      // Điều hướng thẳng vào dashboard
      navigate("/staff/dashboard");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || "Có lỗi xảy ra, vui lòng thử lại",
        );
      } else {
        toast.error("Có lỗi xảy ra, vui lòng thử lại");
      }
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
        {/* Decor */}
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Lock size={120} className="text-orange" />
        </div>

        <div className="relative">
          <h2 className="text-3xl font-black italic text-white uppercase leading-none">
            Thiết lập <br />{" "}
            <span className="text-orange text-4xl">Mật khẩu mới</span>
          </h2>
          <p className="text-zinc-500 text-sm mt-4 font-medium">
            Chào <span className="text-white font-bold">{user?.name}</span>, bạn
            cần thay đổi mật khẩu mặc định để đảm bảo an toàn cho hệ thống.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-zinc-400 ml-2">
                Mật khẩu mới
              </label>
              <input
                {...register("newPassword")}
                type="password"
                className="w-full bg-black border border-zinc-800 h-14 px-5 rounded-2xl text-white focus:border-orange outline-none transition-all placeholder:text-zinc-700"
                placeholder="Nhập ít nhất 8 ký tự"
              />
              {errors.newPassword && (
                <p className="text-[10px] text-orange italic ml-2">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-zinc-400 ml-2">
                Xác nhận mật khẩu
              </label>
              <input
                {...register("confirmPassword")}
                type="password"
                className="w-full bg-black border border-zinc-800 h-14 px-5 rounded-2xl text-white focus:border-orange outline-none transition-all placeholder:text-zinc-700"
                placeholder="Nhập lại mật khẩu mới"
              />
              {errors.confirmPassword && (
                <p className="text-[10px] text-orange italic ml-2">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              disabled={isLoading}
              className="w-full bg-orange text-black h-14 rounded-2xl font-black hover:bg-white transition-all active:scale-95 disabled:opacity-50 mt-4 uppercase tracking-tighter"
            >
              {isLoading ? "Đang xử lý..." : "Xác nhận & Hoàn tất"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
