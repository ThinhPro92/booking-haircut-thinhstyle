export type UserRole = "customer" | "staff" | "admin";
export type StaffRole = "barber" | "assistant" | "admin";

export interface UserProps {
  id?: string;
  name: string;
  phone?: string; // chỉ customer
  email?: string; // admin + staff
  password: string;
  role: UserRole;
  avatar?: string;
  violationCount: number;
  isActive: boolean;
  blacklistReason?: string | null;
  mustChangePassword: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface StaffProps {
  id?: string;
  userId: string;
  role: StaffRole;
  isBookable: boolean;
  isActive: boolean;
  createdAt: Date;
}

export interface ServiceCategoryProps {
  id?: string;
  name: string;
  isActive: boolean;
  orderIndex: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceProps {
  id?: string;
  categoryId: string;
  name: string;
  price: number;
  image?: string;
  totalDuration: number;
  barberDuration: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface StaffServiceProps {
  id?: string;
  staffId: string;
  serviceId: string;
  createdAt: Date;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";

export interface BookingProps {
  id?: string;
  bookingCode: string;
  staffId: string;
  customerId: string;
  startTime: Date;
  barberEndTime: Date;
  totalEndTime: Date;
  status: BookingStatus;
  cancelledReason?: string | null;
  checkInAt?: Date | null;
  isReviewed?: boolean;
  violationApplied: number;
  note?: string | null;
  revenue?: number;
  customer?: { id: string; name: string; phone?: string | null };
  services?: Array<{ id: string; name: string; price: number }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface BookingServiceProps {
  id?: string;
  bookingId: string;
  serviceId: string;
}

export interface BookingPhaseProps {
  id?: string;
  bookingId: string;
  servicePhaseId: string;
  startTime: Date;
  endTime: Date;
  assignedStaffId?: string | null;
}

export interface ServicePhaseProps {
  id?: string;
  serviceId: string;
  name: string;
  duration: number;
  requireBarber: boolean;
  requireStaff: boolean;
  orderIndex: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface StaffWorkingHourProps {
  id?: string;
  staffId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isDayOff: boolean;
  createdAt: Date;
}

export interface BookingLogProps {
  id?: string;
  bookingId: string;
  action: string; // confirm / cancel / complete / no_show / change_time / override / check_in
  note?: string | null;
  createdBy: string; // user_id (admin/barber/customer)
  createdAt: Date;
}

export type ReviewRating = "bad" | "normal" | "good";
export type ReviewStatus = "pending" | "approved" | "hidden";
export interface ReviewProps {
  id?: string;
  bookingId: string;
  customerId: string;
  rating: ReviewRating;
  comment?: string | null;
  reply?: string;
  status: ReviewStatus;
  isPublic: boolean;
  createdAt: Date;
}

export interface BlogProps {
  id?: string;
  title: string;
  content: string;
  coverImage: string; // URL từ Cloudinary
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ViolationLogProps {
  id?: string;
  customerId: string;
  bookingId?: string; // ref booking nếu từ no_show/hủy
  type: "no_show" | "late_cancel" | "other";
  reason: string;
  violationCountAdded: number;
  createdAt: Date;
}
