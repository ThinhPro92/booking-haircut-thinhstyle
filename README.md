# ✂️ ThinhStyle - Haircut Booking System

ThinhStyle là hệ thống quản lý đặt lịch cắt tóc trực tuyến hiện đại, giúp kết nối khách hàng và các Barber (thợ cắt tóc) một cách chuyên nghiệp. Dự án được xây dựng với tư duy **Clean Architecture** để đảm bảo tính mở rộng, dễ bảo trì và hiệu suất cao.

---

## 🏗️ Kiến trúc Hệ thống (Clean Architecture)

Phần Backend của dự án tuân thủ chặt chẽ các lớp của Kiến trúc Sạch:

- **Domain Layer**: Chứa Entities, Business Logic (Use Cases) và quy tắc nghiệp vụ cốt lõi.
- **Application Layer**: Định nghĩa các Ports (Interfaces) cho Repositories.
- **Infrastructure Layer**: Triển khai chi tiết về kỹ thuật như Mongoose Models, Database Connection, và Repositories thực thi.
- **Interface/Adapter Layer**: Chứa Controllers xử lý Request/Response, Routes và Middlewares.

---

## 🌟 Các Chức năng Quan trọng

### 1. Đối với Khách hàng (Customer)

- Xem lịch trống (Available Slots): Tìm kiếm thợ và khung giờ còn trống theo thời gian thực.
- Đặt lịch (Booking): Chọn thợ, chọn dịch vụ và thời gian cắt tóc.
- Quản lý lịch hẹn: Xem danh sách lịch đã đặt, trạng thái lịch (Chờ, Xác nhận, Hoàn thành).
- Check-in bằng QR: Nhận mã QR cho mỗi lịch hẹn để check-in nhanh tại cửa hàng.

### 2. Đối với Thợ (Staff/Barber)

- Quản lý danh sách lịch: Theo dõi các lịch hẹn được phân công.
- Xác nhận/Hủy lịch: Chủ động quản lý thời gian làm việc.
- Quét mã QR: Thực hiện check-in cho khách nhanh chóng qua giao diện mobile.
- Thông báo Real-time: Nhận thông báo ngay lập tức khi có lịch mới qua Socket.io.

### 3. Đối với Quản trị viên (Admin)

- Tổng quan hệ thống: Quản lý toàn bộ lịch hẹn, khách hàng và nhân viên.
- Cấu hình dịch vụ: Thêm/Sửa/Xóa các gói dịch vụ và thời gian thực hiện.
- Báo cáo & Thống kê: Theo dõi doanh thu và hiệu suất làm việc của thợ.

---

## 🚀 Hướng dẫn Build và Cài đặt

### 🔧 Yêu cầu hệ thống

- Node.js: Phiên bản 16.x trở lên
- MongoDB: Cài local hoặc dùng MongoDB Atlas

---

### 1. Cài đặt Backend

```bash
cd ThinhStyle_CatLaSuong_Backend
npm install

cp .env.example .env
# chỉnh sửa MONGO_URI, JWT_SECRET, PORT...

npm run dev
npm run build
npm start
```

---

### 2. Cài đặt Frontend

```bash
cd ThinhStyle_CatLaSuong_Frontend
npm install

cp .env.example .env.local
# chỉnh sửa VITE_API_URL

npm run dev
npm run build
```

---

## 📂 Cấu trúc Thư mục Chính

### Backend (/src)

- application/ports: Interface Repository
- domain/entities: Định nghĩa dữ liệu
- domain/use-cases: Logic nghiệp vụ
- infrastructure: Database + Repository
- interfaces/http: Controllers, Routes
- shared: Utils, Config, Middlewares

### Frontend

- src/components: UI components
- src/pages: Các trang
- src/services: Gọi API
- src/store: State management

---

## 🛠 Công nghệ Sử dụng

- **Backend**: Node.js, TypeScript, Express, MongoDB (Mongoose), Socket.io, Zod
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Lucide
- **Tools**: Git, Postman, Dayjs

---

## 👤 Tác giả

**Thịnh (ThinhStyle) - Software Developer**

GitHub: https://github.com/ThinhPro92
