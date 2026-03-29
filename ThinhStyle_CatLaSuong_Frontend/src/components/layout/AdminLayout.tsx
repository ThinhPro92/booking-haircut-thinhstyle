import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar"; // Import Sidebar vừa tạo

const AdminLayout = () => (
  <div className="flex min-h-screen bg-black text-white">
    <AdminSidebar />
    <main className="flex-1 overflow-y-auto">
      <div className="p-8">
        <Outlet />
      </div>
    </main>
  </div>
);

export default AdminLayout;
