import { BookingFactory } from "../factories/BookingFactory";
import { ApiError } from "../../../../shared/utils/ApiError";

export class BookingAuthHelper {
  /**
   * Lấy Staff ID từ User ID
   * Nếu là staff, lấy staff ID
   * Nếu là admin/customer, trả về userId
   */
  static async getActorId(userId: string, userRole: string): Promise<string> {
    if (userRole === "staff") {
      const staffRepo = BookingFactory.getStaffRepository();
      const staff = await staffRepo.findByUserId(userId);
      if (!staff) {
        throw new ApiError(403, "Không tìm thấy hồ sơ nhân viên");
      }
      return staff.id!;
    }
    return userId;
  }

  /**
   * Kiểm tra xem user có phải là owner của staff hay không
   */
  static async isStaffOwner(
    userId: string,
  ): Promise<{ staffId: string; isStaff: boolean }> {
    const staffRepo = BookingFactory.getStaffRepository();
    const staff = await staffRepo.findByUserId(userId);

    if (!staff) {
      return { staffId: "", isStaff: false };
    }

    return { staffId: staff.id!, isStaff: true };
  }

  /**
   * Kiểm tra xem user có là barber của booking hay không
   */
  static isBookingStaff(bookingStaffId: string, actorStaffId: string): boolean {
    return bookingStaffId === actorStaffId;
  }

  /**
   * Kiểm tra xem user có là customer của booking hay không
   */
  static isBookingCustomer(
    bookingCustomerId: string,
    actorUserId: string,
  ): boolean {
    return bookingCustomerId === actorUserId;
  }

  /**
   * Kiểm tra xem user có quyền xem booking log hay không
   */
  static async canViewBookingLog(
    bookingCustomerId: string,
    bookingStaffId: string,
    userId: string,
    userRole: string,
  ): Promise<boolean> {
    if (userRole === "admin") {
      return true;
    }

    if (this.isBookingCustomer(bookingCustomerId, userId)) {
      return true;
    }

    if (userRole === "staff") {
      const { staffId, isStaff } = await this.isStaffOwner(userId);
      if (isStaff && this.isBookingStaff(bookingStaffId, staffId)) {
        return true;
      }
    }

    return false;
  }
}
