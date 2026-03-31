import { BookingModel } from "./../../database/models/Booking.model";
import { Types } from "mongoose";

import dayjs from "../../../shared/configs/dayjs";
import { UserModel } from "../../database/models/User.model";
import { BookingStatus } from "../../../domain/entities/types";
import { BookingServiceModel } from "../../database/models/BookingService.model";

export class BookingQueryHelper {
  static async findAllWithFilters(
    options: any = {},
  ): Promise<{ docs: any[]; total: number }> {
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

    return { docs, total };
  }

  static async findByCustomerIdAgg(
    customerId: string,
    status?: BookingStatus[],
    options: any = {},
  ): Promise<any[]> {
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

    return docs;
  }

  static async findByStaffIdWithDetails(
    staffId: string,
    options: any = {},
  ): Promise<any[]> {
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

    return docs;
  }

  static async hasScheduleOverlap(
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

  static async getTopStaffStats(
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

  static async getRevenueStats(start: Date, end: Date): Promise<number> {
    const result = await BookingModel.aggregate([
      {
        $match: { created_at: { $gte: start, $lte: end }, status: "completed" },
      },
      { $group: { _id: null, total: { $sum: "$revenue" } } },
    ]);
    return result.length > 0 ? result[0].total : 0;
  }

  static async getPopularServiceStats(
    start: Date,
    end: Date,
  ): Promise<{ serviceId: string; count: number } | null> {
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

  static async getBookingServices(bookingId: string): Promise<any[]> {
    const bookingServices = await BookingServiceModel.find({
      booking_id: new Types.ObjectId(bookingId),
    })
      .populate("service_id")
      .lean()
      .exec();

    return bookingServices
      .filter((bs: any) => bs.service_id)
      .map((bs: any) => ({
        id: bs.service_id._id.toString(),
        name: bs.service_id.name,
        price: bs.service_id.price,
      }));
  }

  static async getCustomerDetails(customerId: string): Promise<any> {
    return await UserModel.findById(customerId)
      .select("name phone")
      .lean()
      .exec();
  }

  static async findOverdueBookings(): Promise<any[]> {
    const now = dayjs();
    const threshold = now.subtract(15, "minute").toDate();

    return await BookingModel.find({
      status: { $in: ["confirmed", "pending"] },
      start_time: { $lt: threshold },
      check_in_at: null,
    }).lean();
  }
}
