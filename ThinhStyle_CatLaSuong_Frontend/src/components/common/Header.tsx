import { Link } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { LucideMenu, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { CalendarRange, LogOut } from "lucide-react";

const NAV_LINKS = [
  { to: "/", label: "Trang chủ" },
  { to: "/booking", label: "Đặt lịch" },
  { to: "/services", label: "Dịch vụ" },
  { to: "/blog", label: "Kiểu tóc hot" },
];

const Header = () => {
  const { user, logout, isAuthenticated } = useAuthStore();
  const [time, setTime] = useState(new Date());
  const handleLogout = () => {
    logout();
    toast.success("Đã đăng xuất thành công. Hẹn gặp lại!");
  };
  // Cập nhật đồng hồ VN mỗi giây
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatVNTime = (date: Date) => {
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatVNDate = (date: Date) => {
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <header className="bg-black/95 border-b border-orange/20 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-20 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-white font-black text-2xl italic shrink-0">
          THINH <span className="text-orange text-3xl font-serif">STYLE</span>
        </Link>

        {/* Navigation Desktop */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-zinc-300 hover:text-orange transition-colors font-medium text-sm uppercase tracking-widest"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Đồng hồ & Auth */}
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex flex-col items-end border-l border-orange/20 pl-6">
            <div className="flex items-center gap-2 text-orange font-mono font-bold">
              <Clock size={14} />
              {formatVNTime(time)}
            </div>
            <div className="text-[10px] text-zinc-500 uppercase tracking-tighter">
              {formatVNDate(time)}
            </div>
          </div>

          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              {/* Nút Lịch của tôi - Style công nghệ */}
              <Link to="/my-bookings">
                <Button
                  variant="ghost"
                  className="group flex items-center gap-2 hover:bg-zinc-900 text-zinc-300 hover:text-orange transition-all px-4"
                >
                  <div className="relative">
                    <CalendarRange
                      size={20}
                      className="group-hover:scale-110 transition-transform"
                    />
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange rounded-full animate-ping"></span>
                  </div>
                  <span className="text-xs font-black italic uppercase hidden md:block">
                    Lịch của tôi
                  </span>
                </Button>
              </Link>

              <div className="h-8 w-[1px] bg-orange/20 mx-2" />

              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] text-zinc-500 font-bold uppercase leading-none">
                    Khách hàng
                  </p>
                  <p className="text-sm font-black italic text-white leading-tight">
                    {user?.name || user?.phone}
                  </p>
                </div>
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  size="icon"
                  className="text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-full"
                >
                  <LogOut size={20} />
                </Button>
              </div>
            </div>
          ) : (
            <Link to="/auth/login">
              <Button className="bg-orange hover:bg-white text-black font-black h-10 px-6 rounded-none skew-x-[-12deg] transition-all duration-300 border-2 border-orange">
                <span className="skew-x-[12deg]">ĐĂNG NHẬP</span>
              </Button>
            </Link>
          )}

          {/* Mobile Menu Icon */}
          <Button variant="ghost" className="md:hidden text-orange">
            <LucideMenu />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
