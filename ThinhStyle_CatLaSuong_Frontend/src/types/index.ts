// --- AUTH & USER ---
export type UserRole = "customer" | "staff" | "admin";
export type StaffRole = "barber" | "assistant" | "admin";

export interface User {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  role: UserRole;
  avatar?: string;
  violationCount: number;
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt?: string;
}
export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}
// --- STAFF ---
export interface Staff {
  id: string;
  userId: string;
  name: string;
  role: StaffRole;
  isBookable: boolean;
  isActive: boolean;
  avatar?: string;
}

// --- SERVICE ---
export interface Service {
  id: string;
  categoryId: string;
  category?: ServiceCategory;
  name: string;
  price: number;
  image?: string;
  totalDuration: number;
  barberDuration: number;
  isActive: boolean;
}

export interface ServiceCategory {
  id: string;
  name: string;
  isActive: boolean;
  orderIndex: number;
}

// --- BOOKING ---
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";

export interface Booking {
  id: string;
  bookingCode: string;
  staffId: string;
  staff?: Staff;
  customerId: string;
  customer?: User; // Thêm dòng này để lấy thông tin khách (tên, avatar)
  isReviewed?: boolean;
  startTime: string;
  barberEndTime: string;
  totalEndTime: string;
  status: BookingStatus;
  revenue?: number;
  totalPrice: number;
  services: Service[];
  note?: string;
  qrCode?: string;
}

export interface BookingFormData {
  staffId: string;
  serviceIds: string[];
  startTime: string;
}

// --- RESPONSE WRAPPER ---
export interface APIResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

// --- REVIEW & BLOG ---
export type ReviewRating = "bad" | "normal" | "good";
export type ReviewStatus = "pending" | "approved" | "hidden";
export interface Review {
  id: string;
  customerId: string;
  customerName?: string;
  customerAvatar?: string;
  rating: ReviewRating;
  comment?: string;
  reply?: string;
  status: ReviewStatus;
  isPublic: boolean;
  createdAt: string;
}

export interface Blog {
  id: string;
  title: string;
  content: string;
  coverImage: string;
  isActive: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt?: string;
}
export interface PaginatedBlogResponse {
  success: boolean;
  blogs: Blog[];
  total: number;
}
export interface HomeData {
  activeServices: Service[];
  publicReviews: Review[];
  activeBlogs: Blog[];
}
export interface DashboardStats {
  totalBookings: number;
  revenue: number;
  topBarber?: {
    name: string;
    totalBookings: number;
  };
  popularService?: {
    name: string;
    count: number;
  };
}

export interface ChartData {
  dailyBookings: Array<{
    date: string;
    count: number;
  }>;
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
  }>;
}

export interface ViolationSummary {
  customerId: string;
  customerName?: string;
  violationCount: number;
  isBlacklisted: boolean;
}

export interface ViolationLog {
  id: string;
  type: string;
  reason: string;
  bookingId?: string;
  createdAt: string;
}

export interface ViolationDetail {
  violationCount: number;
  isBlacklisted: boolean;
  blacklistReason?: string;
  logs: ViolationLog[];
}
export const STATUS_CONFIG: Record<
  BookingStatus,
  { label: string; color: string }
> = {
  pending: {
    label: "Chờ xác nhận",
    color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  },
  confirmed: {
    label: "Đã xác nhận",
    color: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  },
  in_progress: {
    label: "Đang thực hiện",
    color: "bg-orange/20 text-orange border-orange/30",
  },
  completed: {
    label: "Hoàn thành",
    color: "bg-green-500/20 text-green-400 border-green-500/30",
  },
  cancelled: {
    label: "Đã hủy",
    color: "bg-red-500/20 text-red-400 border-red-500/30",
  },
  no_show: {
    label: "No-show",
    color: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  },
};
