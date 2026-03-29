import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { useEffect } from "react";

interface ProtectedRouteProps {
  allowedRoles?: ("customer" | "staff" | "admin")[];
}

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const { user, isLoading } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      toast.error("Bạn cần đăng nhập để thực hiện hành động này", {
        description: "Vui lòng đăng nhập tài khoản của bạn.",
        duration: 3000,
      });
    }
  }, [user, isLoading]);

  if (isLoading) {
    return (
      <div className="h-screen bg-black flex items-center justify-center text-orange animate-pulse font-black italic">
        CHỜ CHÚT...
      </div>
    );
  }

  // Chưa đăng nhập: Chuyển hướng về login và lưu lại vị trí trang đang định vào (state: { from: location })
  if (!user) {
    // Nếu đường dẫn bắt đầu bằng /staff hoặc /admin thì về /admin/login, ngược lại về /auth/login
    const loginPath =
      location.pathname.startsWith("/staff") ||
      location.pathname.startsWith("/admin")
        ? "/admin/login"
        : "/auth/login";
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  // Sai quyền: Chuyển về Home
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    toast.warning("Bạn không có quyền truy cập khu vực này");
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
