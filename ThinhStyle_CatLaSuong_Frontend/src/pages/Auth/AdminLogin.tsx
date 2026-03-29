import { useForm } from "react-hook-form";
import { useAuthStore } from "@/stores/authStore";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// Định nghĩa schema validation đơn giản
const adminLoginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải ít nhất 6 ký tự"),
});

type AdminLoginForm = z.infer<typeof adminLoginSchema>;

const AdminLogin = () => {
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginForm>({
    resolver: zodResolver(adminLoginSchema),
  });

  const onSubmit = async (data: AdminLoginForm) => {
    try {
      await login(data.email, data.password);
      const user = useAuthStore.getState().user;

      if (user && user.role === "customer") {
        toast.error("Tài khoản này không có quyền truy cập quản trị");
        useAuthStore.getState().logout();
        return;
      }

      // Kiểm tra đổi mật khẩu (Chỉ dành cho staff)
      if (user?.role === "staff" && user?.mustChangePassword) {
        toast.warning("Tài khoản mới: Vui lòng thay đổi mật khẩu!");
        navigate("/admin/change-password");
        return;
      }

      // ĐIỀU HƯỚNG THEO ROLE
      toast.success("Hệ thống đã sẵn sàng");
      if (user?.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/staff/dashboard");
      }
    } catch (error) {
      console.log(error);
      toast.error("Tài khoản hoặc mật khẩu quản trị không chính xác");
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black italic text-orange tracking-tighter uppercase">
            Admin <span className="text-white">Panel</span>
          </h1>
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-2">
            Hệ thống quản lý nội bộ
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <input
              {...register("email")}
              placeholder="Email công việc"
              className="w-full bg-zinc-800 border-zinc-700 h-14 px-5 rounded-2xl text-white outline-none focus:border-orange transition-all"
            />
            {errors.email && (
              <p className="text-[10px] text-orange italic ml-2">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <input
              {...register("password")}
              type="password"
              placeholder="Mật khẩu"
              className="w-full bg-zinc-800 border-zinc-700 h-14 px-5 rounded-2xl text-white outline-none focus:border-orange transition-all"
            />
            {errors.password && (
              <p className="text-[10px] text-orange italic ml-2">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            disabled={isLoading}
            className="w-full bg-orange h-14 rounded-2xl font-black text-black hover:bg-white transition-all active:scale-95 disabled:opacity-50 mt-4"
          >
            {isLoading ? "ĐANG XÁC THỰC..." : "ĐĂNG NHẬP HỆ THỐNG"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
