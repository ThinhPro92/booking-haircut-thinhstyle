import { Types } from "mongoose";
import { IBookingRepository } from "../../application/ports/repositories/IBookingRepository";
import { BookingProps, BookingStatus } from "../../domain/entities/types";
import { BookingModel } from "../database/models/Booking.model";
import dayjs from "../../shared/configs/dayjs";
import { BookingServiceModel } from "../database/models/BookingService.model";
import { UserModel } from "../database/models/User.model";
import { BookingLogModel } from "../database/models/BookingLog.model";
import { ViolationLogModel } from "../database/models/ViolationLog.model";

export class BookingRepository implements IBookingRepository {
  private mapToEntity(doc: any): BookingProps {
    return {
      id: doc._id.toString(),
      bookingCode: doc.booking_code,
      staffId: doc.staff_id.toString(),
      customerId: doc.customer_id.toString(),
      startTime: doc.start_time,
      barberEndTime: doc.barber_end_time,
      totalEndTime: doc.total_end_time,
      status: doc.status as any,
      violationApplied: doc.violation_applied,
      note: doc.note,
      checkInAt: doc.check_in_at,
      revenue: doc.revenue || 0,
      createdAt: doc.created_at,
      updatedAt: doc.updated_at,
      services: [],
    };
  }

  async create(booking: BookingProps): Promise<BookingProps> {
    const doc = new BookingModel({
      booking_code: booking.bookingCode,
      staff_id: booking.staffId,
      customer_id: booking.customerId,
      start_time: booking.startTime,
      barber_end_time: booking.barberEndTime,
      total_end_time: booking.totalEndTime,
      status: booking.status,
      violation_applied: booking.violationApplied,
      note: booking.note,
    });
    await doc.save();
    return this.mapToEntity(doc.toObject());
  }
  async findAll(
    options: any = {},
  ): Promise<{ bookings: BookingProps[]; total: number }> {
    const {
      status,
      date,
      search,
      sortBy = "start_time",
      sortOrder = "desc",
      limit = 10,
      skip = 0,
    } = options;

    const query: any = {};
    if (status && status.length > 0) query.status = { $in: status };
    if (date) {
      const startOfDay = dayjs(date).startOf("day").toDate();
      const endOfDay = dayjs(date).endOf("day").toDate();
      query.start_time = { $gte: startOfDay, $lte: endOfDay };
    }
    if (search) {
      const customers = await UserModel.find({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ],
      })
        .select("_id")
        .lean();

      const customerIds = customers.map((c) => c._id);

      query.$or = [
        { booking_code: { $regex: search, $options: "i" } },
        { customer_id: { $in: customerIds } },
      ];
    }

    const [docs, total] = await Promise.all([
      BookingModel.find(query)
        .sort({ [sortBy]: sortOrder === "asc" ? 1 : -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      BookingModel.countDocuments(query).exec(),
    ]);

    const bookings = await Promise.all(
      docs.map(async (doc) => {
        const entity = this.mapToEntity(doc);

        const customer = await UserModel.findById(doc.customer_id)
          .select("name phone")
          .lean()
          .exec();

        if (customer) {
          entity.customer = {
            id: customer._id.toString(),
            name: customer.name,
            phone: customer.phone ?? undefined,
          };
        }

        return entity;
      }),
    );

    return { bookings, total };
  }
  async findById(id: string): Promise<BookingProps | null> {
    const doc = await BookingModel.findById(id).lean().exec();
    if (!doc) return null;

    const entity = this.mapToEntity(doc);

    const bookingServices = await BookingServiceModel.find({
      booking_id: doc._id,
    })
      .populate("service_id")
      .lean()
      .exec();

    entity.services = bookingServices
      .filter((bs: any) => bs.service_id)
      .map((bs: any) => ({
        id: bs.service_id._id.toString(),
        name: bs.service_id.name,
        price: bs.service_id.price,
      }));

    return entity;
  }

  async findByCustomerId(
    customerId: string,
    status?: BookingStatus[],
    options: {
      sortBy?: string;
      sortOrder?: "asc" | "desc";
      limit?: number;
      skip?: number;
    } = {},
  ): Promise<BookingProps[]> {
    const {
      sortBy = "start_time",
      sortOrder = "desc",
      limit = 10,
      skip = 0,
    } = options;

    const matchQuery: any = { customer_id: new Types.ObjectId(customerId) };
    if (status && status.length > 0) {
      matchQuery.status = { $in: status };
    }

    const mongoSortBy =
      sortBy === "startTime"
        ? "start_time"
        : sortBy === "createdAt"
          ? "created_at"
          : sortBy;

    const docs = await BookingModel.aggregate([
      { $match: matchQuery },
      {
        $lookup: {
          from: "reviews",
          localField: "_id",
          foreignField: "booking_id",
          as: "review_data",
        },
      },
      {
        $addFields: {
          isReviewed: { $gt: [{ $size: "$review_data" }, 0] },
        },
      },
      { $sort: { [mongoSortBy]: sortOrder === "desc" ? -1 : 1 } },
      { $skip: skip },
      { $limit: limit },
    ]);

    return docs.map((doc) => {
      const entity = this.mapToEntity(doc);
      entity.isReviewed = doc.isReviewed;
      return entity;
    });
  }
  async findByCode(code: string): Promise<BookingProps | null> {
    const doc = await BookingModel.findOne({ booking_code: code })
      .lean()
      .exec();
    return doc ? this.mapToEntity(doc) : null;
  }
  async findByStaffId(
    staffId: string,
    options: any = {},
  ): Promise<BookingProps[]> {
    const {
      status,
      date,
      sortBy = "start_time",
      sortOrder = "desc",
      limit = 50,
      skip = 0,
    } = options;

    const query: any = { staff_id: staffId };
    if (status && status.length > 0) query.status = { $in: status };
    if (date) {
      const startOfDay = dayjs(date).startOf("day").toDate();
      const endOfDay = dayjs(date).endOf("day").toDate();
      query.start_time = { $gte: startOfDay, $lte: endOfDay };
    }

    const docs = await BookingModel.find(query)
      .sort({ [sortBy]: sortOrder === "asc" ? 1 : -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();

    return Promise.all(
      docs.map(async (doc) => {
        const entity = this.mapToEntity(doc);

        const customer = await UserModel.findById(doc.customer_id)
          .select("name phone")
          .lean()
          .exec();

        if (customer) {
          entity.customer = {
            id: customer._id.toString(),
            name: customer.name,
            phone: customer.phone || undefined,
          };
        }

        const bookingServices = await BookingServiceModel.find({
          booking_id: doc._id,
        })
          .populate("service_id")
          .lean()
          .exec();

        entity.services = bookingServices
          .filter((bs: any) => bs.service_id)
          .map((bs: any) => ({
            id: bs.service_id._id.toString(),
            name: bs.service_id.name,
            price: bs.service_id.price,
          }));

        return entity;
      }),
    );
  }
  async findActiveByCustomerId(
    customerId: string,
  ): Promise<BookingProps | null> {
    const doc = await BookingModel.findOne({
      customer_id: customerId,
      status: { $in: ["pending", "confirmed", "in_progress"] },
    })
      .lean()
      .exec();

    return doc ? this.mapToEntity(doc) : null;
  }
  async countByStaffId(staffId: string, options: any = {}): Promise<number> {
    const { status, date } = options;
    const query: any = { staff_id: staffId };
    if (status && status.length > 0) query.status = { $in: status };
    if (date) {
      const startOfDay = dayjs(date).startOf("day").toDate();
      const endOfDay = dayjs(date).endOf("day").toDate();
      query.start_time = { $gte: startOfDay, $lte: endOfDay };
    }
    return BookingModel.countDocuments(query).exec();
  }

  async hasOverlap(
    staffId: string,
    newStart: Date,
    newBarberEnd: Date,
    excludeBookingId?: string,
  ): Promise<boolean> {
    const query: any = {
      staff_id: staffId,
      status: { $nin: ["cancelled", "no_show"] },
      $or: [
        { start_time: { $gte: newStart, $lt: newBarberEnd } },
        { barber_end_time: { $gt: newStart, $lte: newBarberEnd } },
        {
          start_time: { $lte: newStart },
          barber_end_time: { $gte: newBarberEnd },
        },
      ],
    };

    if (excludeBookingId) {
      query._id = { $ne: new Types.ObjectId(excludeBookingId) };
    }

    const overlapping = await BookingModel.findOne(query).lean().exec();
    return !!overlapping;
  }

  async countByCustomerId(
    customerId: string,
    status?: BookingStatus[],
  ): Promise<number> {
    const query: any = { customer_id: customerId };
    if (status && status.length > 0) {
      query.status = { $in: status };
    }
    return BookingModel.countDocuments(query).exec();
  }

  async update(booking: BookingProps): Promise<BookingProps> {
    if (!booking.id) throw new Error("Booking ID required");

    const updatedDoc = await BookingModel.findByIdAndUpdate(
      booking.id,
      {
        status: booking.status,
        revenue: booking.revenue,
        note: booking.note,
        cancelled_reason: booking.cancelledReason,
        violation_applied: booking.violationApplied,
        check_in_at: booking.checkInAt,
        updated_at: booking.updatedAt,
      },
      { new: true },
    )
      .lean()
      .exec();

    if (!updatedDoc) throw new Error("Booking not found");
    return this.mapToEntity(updatedDoc);
  }

  async countByPeriod(
    start: Date,
    end: Date,
    status?: BookingStatus,
  ): Promise<number> {
    const query: any = { created_at: { $gte: start, $lte: end } };
    if (status) query.status = status;
    return await BookingModel.countDocuments(query);
  }

  async findByPeriod(
    start: Date,
    end: Date,
    status?: BookingStatus,
  ): Promise<BookingProps[]> {
    const query: any = { created_at: { $gte: start, $lte: end } };
    if (status) query.status = status;
    const docs = await BookingModel.find(query).lean();
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async getTopStaff(
    start: Date,
    end: Date,
  ): Promise<{ staffId: string; count: number } | null> {
    const result = await BookingModel.aggregate([
      {
        $match: { created_at: { $gte: start, $lte: end }, status: "completed" },
      },
      { $group: { _id: "$staff_id", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]);
    if (result.length === 0) return null;
    return { staffId: result[0]._id.toString(), count: result[0].count };
  }

  async getRevenueByPeriod(start: Date, end: Date): Promise<number> {
    const result = await BookingModel.aggregate([
      {
        $match: { created_at: { $gte: start, $lte: end }, status: "completed" },
      },
      { $group: { _id: null, total: { $sum: "$revenue" } } },
    ]);
    return result.length > 0 ? result[0].total : 0;
  }

  async getPopularService(start: Date, end: Date): Promise<any> {
    const result = await BookingServiceModel.aggregate([
      { $addFields: { booking_id_obj: { $toObjectId: "$booking_id" } } },
      {
        $lookup: {
          from: "bookings",
          localField: "booking_id_obj",
          foreignField: "_id",
          as: "booking_info",
        },
      },
      { $unwind: "$booking_info" },
      {
        $match: {
          "booking_info.created_at": { $gte: start, $lte: end },
          "booking_info.status": "completed",
        },
      },
      { $group: { _id: "$service_id", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]);
    if (result.length === 0) return null;
    return { serviceId: result[0]._id.toString(), count: result[0].count };
  }

  async autoUpdateNoShow(): Promise<
    { id: string; customerId: string; staffId: string }[]
  > {
    const now = dayjs();
    const threshold = now.subtract(15, "minute").toDate();

    // 1. Tìm các lịch quá hạn 15p chưa check-in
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

  async findAllByCustomer(customerId: string): Promise<any[]> {
    const bookings = await BookingModel.find({
      customer_id: customerId,
    }).lean();

    return Promise.all(
      bookings.map(async (b) => {
        const services = await BookingServiceModel.find({ booking_id: b._id })
          .populate("service_id")
          .lean();

        return {
          ...this.mapToEntity(b),
          services: services.map((s: any) => ({
            id: s.service_id._id,
            name: s.service_id.name,
            price: s.service_id.price,
          })),
        };
      }),
    );
  }

  async isCustomerActive(customerId: string): Promise<boolean> {
    const user = await UserModel.findById(customerId).lean().exec();
    if (!user) return false;
    return !!user.is_active;
  }

  async incrementCustomerViolation(customerId: string): Promise<void> {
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
}
