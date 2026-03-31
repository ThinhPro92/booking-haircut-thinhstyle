import { BookingModel } from "../../database/models/Booking.model";
import { BookingServiceModel } from "../../database/models/BookingService.model";
import { UserModel } from "../../database/models/User.model";
import { ViolationLogModel } from "../../database/models/ViolationLog.model";
import dayjs from "../../../shared/configs/dayjs";

export class BookingBusinessHelper {
  static async autoUpdateNoShow(): Promise<
    { id: string; customerId: string; staffId: string }[]
  > {
    const now = dayjs();
    const threshold = now.subtract(15, "minute").toDate();

    const overdue = await BookingModel.find({
      status: { $in: ["confirmed", "pending"] },
      start_time: { $lt: threshold },
      check_in_at: null,
    }).lean();

    if (overdue.length === 0) return [];

    const bookingIds = overdue.map((b) => b._id);
    const uniqueCustomerIds = [
      ...new Set(overdue.map((b) => b.customer_id.toString())),
    ];

    await BookingModel.updateMany({ _id: { $in: bookingIds } } as any, {
      $set: { status: "no_show", updated_at: new Date() },
    });

    const logPromises = overdue.map((b) => {
      return ViolationLogModel.create({
        customer_id: b.customer_id,
        booking_id: b._id,
        type: "no_show",
        reason:
          "Hệ thống tự động ghi nhận: Khách không đến quá 15 phút (No-show)",
        violation_count_added: 1,
        created_at: new Date(),
      });
    });

    const violationPromises = uniqueCustomerIds.map((cid) =>
      this.incrementCustomerViolation(cid),
    );

    await Promise.all([...logPromises, ...violationPromises]);

    return overdue.map((b) => ({
      id: b._id.toString(),
      customerId: b.customer_id.toString(),
      staffId: b.staff_id.toString(),
    }));
  }

  static async incrementCustomerViolation(customerId: string): Promise<void> {
    const VIOLATION_LIMIT = 3;

    const updatedUser = await UserModel.findByIdAndUpdate(
      customerId,
      { $inc: { violation_count: 1 } },
      { new: true },
    )
      .lean()
      .exec();

    if (!updatedUser) return;

    const currentCount = Number(updatedUser.violation_count || 0);

    if (currentCount >= VIOLATION_LIMIT) {
      await UserModel.findByIdAndUpdate(customerId, {
        $set: {
          is_active: false,
          blacklist_reason: `Bị khóa tự động do vi phạm ${VIOLATION_LIMIT} lần hủy sát giờ/no-show`,
        },
      });
    }
  }

  static async isCustomerActive(customerId: string): Promise<boolean> {
    const user = await UserModel.findById(customerId).lean().exec();
    if (!user) return false;
    return !!user.is_active;
  }

  static async findAllByCustomerWithServices(
    customerId: string,
  ): Promise<any[]> {
    const bookings = await BookingModel.find({
      customer_id: customerId,
    }).lean();

    return Promise.all(
      bookings.map(async (b) => {
        const services = await BookingServiceModel.find({ booking_id: b._id })
          .populate("service_id")
          .lean();

        return {
          ...b,
          services: services.map((s: any) => ({
            id: s.service_id._id,
            name: s.service_id.name,
            price: s.service_id.price,
          })),
        };
      }),
    );
  }
}
