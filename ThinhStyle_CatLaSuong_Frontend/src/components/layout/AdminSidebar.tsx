import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Scissors,
  LogOut,
  UserCircle,
  ListTree,
  Newspaper,
  Star,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { cn } from "@/lib/utils";

const AdminSidebar = () => {
  const { user, logout } = useAuthStore();

  const menuItems = [
    // Dashboard dành riêng cho Admin
    {
      title: "Tổng quan",
      path: "/admin/dashboard",
      icon: <LayoutDashboard size={20} />,
      roles: ["admin"],
    },
    // Dashboard dành riêng cho Staff
    {
      title: "Lịch làm việc",
      path: "/staff/dashboard",
      icon: <LayoutDashboard size={20} />,
      roles: ["staff"],
    },
    {
      title: "Quản lý Lịch hẹn",
      path: "/admin/bookings",
      icon: <CalendarCheck size={20} />,
      roles: ["admin"],
    },
    {
      title: "Nhân viên (Staff)",
      path: "/admin/staffs",
      icon: <Users size={20} />,
      roles: ["admin"],
    },
    {
      title: "Quản lý Blog",
      path: "/admin/blogs",
      icon: <Newspaper size={20} />,
      roles: ["admin"],
    },
    // NHÓM QUẢN LÝ THỰC ĐƠN
    {
      title: "Danh mục dịch vụ",
      path: "/admin/categories", // Đường dẫn tới trang CategoryManagement
      icon: <ListTree size={20} />,
      roles: ["admin"],
    },
    {
      title: "Dịch vụ",
      path: "/admin/services",
      icon: <Scissors size={20} />,
      roles: ["admin"],
    },
    {
      title: "Quản lý Đánh giá",
      path: "/admin/reviews",
      icon: <Star size={20} />,
      roles: ["admin"],
    },
  ];

  // Lọc menu: Chỉ hiện item mà role của user có quyền
  const filteredMenu = menuItems.filter((item) =>
    item.roles.includes(user?.role || ""),
  );

  return (
    <aside className="w-64 bg-zinc-950 border-r border-zinc-900 flex flex-col h-screen sticky top-0">
      {/* Logo Section */}
      <div className="p-8">
        <h2 className="text-2xl font-black italic tracking-tighter text-white uppercase">
          Thịnh <span className="text-orange">Style</span>
        </h2>
        <div className="flex items-center gap-2">
          <div className="h-[2px] w-4 bg-orange"></div>
          <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-[0.2em]">
            Barber Pro Management
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1">
        {filteredMenu.map((item) => {
          // Thêm một tiêu đề nhỏ để phân cách nếu muốn (Tùy chọn)
          const isServiceGroup = item.path.includes("categories");

          return (
            <div key={item.path}>
              {isServiceGroup && (
                <p className="px-4 mt-6 mb-2 text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                  Menu & Pricing
                </p>
              )}
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-4 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-300 group",
                    isActive
                      ? "bg-orange text-black shadow-[0_10px_20px_rgba(255,102,0,0.2)] scale-[1.02]"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-white",
                  )
                }
              >
                <span
                  className={cn(
                    "transition-transform duration-300 group-hover:rotate-12",
                    "group-[.active]:rotate-0",
                  )}
                >
                  {item.icon}
                </span>
                {item.title}
              </NavLink>
            </div>
          );
        })}
      </nav>

      {/* User & Logout Section */}
      <div className="p-4 border-t border-zinc-900 space-y-4">
        <div className="flex items-center gap-3 px-4 py-3 bg-zinc-900/30 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-orange to-yellow-500 flex items-center justify-center text-black shadow-lg">
            <UserCircle size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-black text-white truncate uppercase italic">
              {user?.name}
            </p>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              <p className="text-[9px] text-orange font-bold uppercase tracking-tighter">
                {user?.role} Mode
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl font-bold text-sm text-zinc-500 hover:text-red-500 hover:bg-red-500/5 transition-all duration-300"
        >
          <LogOut size={20} />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
