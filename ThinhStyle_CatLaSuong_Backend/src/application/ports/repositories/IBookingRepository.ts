import { BookingProps, BookingStatus } from "../../../domain/entities/types";

export interface IBookingRepository {
  create(booking: BookingProps): Promise<BookingProps>;
  findById(id: string): Promise<BookingProps | null>;
  findByCode(code: string): Promise<BookingProps | null>;
  findAll(options: {
    status?: BookingStatus[];
    date?: Date;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    limit?: number;
    skip?: number;
  }): Promise<{ bookings: BookingProps[]; total: number }>;
  findByCustomerId(
    customerId: string,
    status?: BookingStatus[],
    options?: {
      sortBy?: string;
      sortOrder?: "asc" | "desc";
      limit?: number;
      skip?: number;
    },
  ): Promise<BookingProps[]>;
  findActiveByCustomerId(customerId: string): Promise<BookingProps | null>;
  countByCustomerId(
    customerId: string,
    status?: BookingStatus[],
  ): Promise<number>;

  findByStaffId(
    staffId: string,
    options?: {
      status?: BookingStatus[];
      date?: Date;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
      limit?: number;
      skip?: number;
    },
  ): Promise<BookingProps[]>;

  countByStaffId(
    staffId: string,
    options?: { status?: BookingStatus[]; date?: Date },
  ): Promise<number>;

  hasOverlap(
    staffId: string,
    newStart: Date,
    newBarberEnd: Date,
    excludeBookingId?: string,
  ): Promise<boolean>;

  update(booking: BookingProps): Promise<BookingProps>;

  countByPeriod(
    start: Date,
    end: Date,
    status?: BookingStatus,
  ): Promise<number>;

  findByPeriod(
    start: Date,
    end: Date,
    status?: BookingStatus,
  ): Promise<BookingProps[]>;

  getTopStaff(
    start: Date,
    end: Date,
  ): Promise<{ staffId: string; count: number } | null>;

  getPopularService(
    start: Date,
    end: Date,
  ): Promise<{ serviceId: string; count: number } | null>;

  incrementCustomerViolation(customerId: string): Promise<void>;
  isCustomerActive(customerId: string): Promise<boolean>;
  // Thêm lại phương thức doanh thu và auto no-show
  getRevenueByPeriod(start: Date, end: Date): Promise<number>;
  autoUpdateNoShow(): Promise<
    { id: string; customerId: string; staffId: string }[]
  >;
}
