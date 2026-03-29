import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom"; // Thêm Navigate vào đây
import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { Toaster } from "@/components/ui/sonner";
import NotFound from "@/pages/NotFound";
import ClientLayout from "@/components/layout/ClientLayout";
import Login from "@/pages/Auth/Login";
import ForgotPassword from "@/components/auth/ForgotPassword.tsx";
import Register from "@/pages/Auth/Register";
import Home from "./pages/Home";
import ProtectedRoute from "./components/common/ProtectedRoute";
import BookingPage from "./pages/Booking.tsx";
import MyBookings from "./pages/MyBookings";
import StaffDashboard from "./pages/Dashboard/StaffDashboard";
import AdminLayout from "./components/layout/AdminLayout";
import ChangePassword from "./components/auth/ChangePassword.tsx";
import AdminLogin from "./pages/Auth/AdminLogin";
import AdminDashboard from "./pages/Dashboard/AdminDashboard";
import StaffManagement from "./components/admin/StaffManagement.tsx";
import ServiceManagement from "./components/admin/ServiceManagement.tsx";
import CategoryManagement from "./components/admin/CategoryManagement.tsx";
import Services from "./pages/Services.tsx";
import BlogPage from "./pages/BlogPage.tsx";
import Review from "./pages/Review.tsx";
import BlogDetail from "./pages/BlogDetail.tsx";
import BlogManagement from "./components/admin/BlogManagement.tsx";
import BlogDetailAdmin from "./components/blog/BlogDetailAdmin.tsx";
import BookingManagement from "./components/admin/BookingManagement.tsx";
import ReviewManagement from "./components/admin/ReviewManagement.tsx";

const App = () => {
  const { checkAuth, isChecking, user } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isChecking)
    return (
      <div className="h-screen bg-black flex items-center justify-center text-orange animate-pulse font-black italic text-2xl uppercase tracking-tighter">
        THINH STYLE <span className="text-white ml-2">LOADING...</span>
      </div>
    );
  return (
    <BrowserRouter>
      <Routes>
        {/* --- LUỒNG KHÁCH HÀNG (ClientLayout) --- */}
        <Route element={<ClientLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/register" element={<Register />} />
          <Route path="/auth/forgot" element={<ForgotPassword />} />
          <Route path="/services" element={<Services />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:id" element={<BlogDetail />} />
          <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/review/:bookingId" element={<Review />} />
          </Route>
        </Route>

        {/* --- LOGIN RIÊNG CHO ADMIN/STAFF --- */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* --- LUỒNG STAFF & ADMIN BẢO VỆ --- */}
        <Route element={<ProtectedRoute allowedRoles={["staff", "admin"]} />}>
          {/* 1. Trang đổi mật khẩu: CHỈ DÀNH CHO STAFF */}
          <Route
            path="/admin/change-password"
            element={
              user?.role === "admin" ? (
                <Navigate to="/admin/dashboard" replace />
              ) : !user?.mustChangePassword ? (
                <Navigate to="/staff/dashboard" replace />
              ) : (
                <ChangePassword />
              )
            }
          />

          {/* 2. Layout chung cho nội bộ */}
          <Route
            element={
              // Nếu là staff và chưa đổi pass thì bắt buộc đổi
              user?.role === "staff" && user?.mustChangePassword ? (
                <Navigate to="/admin/change-password" replace />
              ) : (
                <AdminLayout />
              )
            }
          >
            {/* 2a. Các Route CHỈ DÀNH CHO ADMIN */}
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/staffs" element={<StaffManagement />} />
              <Route path="/admin/bookings" element={<BookingManagement />} />
              <Route path="/admin/services" element={<ServiceManagement />} />
              <Route
                path="/admin/categories"
                element={<CategoryManagement />}
              />
              <Route path="/admin/blogs" element={<BlogManagement />} />
              <Route path="/admin/blogs/:id" element={<BlogDetailAdmin />} />
              <Route path="/admin/reviews" element={<ReviewManagement />} />
            </Route>

            {/* 2b. Các Route CHỈ DÀNH CHO STAFF */}
            <Route element={<ProtectedRoute allowedRoles={["staff"]} />}>
              <Route path="/staff/dashboard" element={<StaffDashboard />} />
            </Route>
          </Route>
        </Route>
        {/* --- 404 NOT FOUND --- */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster position="top-center" richColors closeButton />
    </BrowserRouter>
  );
};

export default App;
