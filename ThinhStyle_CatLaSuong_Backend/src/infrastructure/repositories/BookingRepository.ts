import { Types } from "mongoose";
import { IBookingRepository } from "../../application/ports/repositories/IBookingRepository";
import { BookingProps, BookingStatus } from "../../domain/entities/types";
import { BookingModel } from "../database/models/Booking.model";
import { BookingServiceModel } from "../database/models/BookingService.model";
import { UserModel } from "../database/models/User.model";
import { BookingQueryHelper } from "./helpers/BookingQueryHelper";
import { BookingBusinessHelper } from "./helpers/BookingBusinessHelper";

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
    const { docs, total } =
      await BookingQueryHelper.findAllWithFilters(options);

    const bookings = await Promise.all(
      docs.map(async (doc) => {
        const entity = this.mapToEntity(doc);
        const customer = await BookingQueryHelper.getCustomerDetails(
          doc.customer_id.toString(),
        );

        if (customer) {
          entity.customer = {
            id: doc.customer_id.toString(),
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
    entity.services = await BookingQueryHelper.getBookingServices(id);

    return entity;
  }

  async findByCustomerId(
    customerId: string,
    status?: BookingStatus[],
    options: any = {},
  ): Promise<BookingProps[]> {
    const docs = await BookingQueryHelper.findByCustomerIdAgg(
      customerId,
      status,
      options,
    );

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
    const docs = await BookingQueryHelper.findByStaffIdWithDetails(
      staffId,
      options,
    );

    return Promise.all(
      docs.map(async (doc) => {
        const entity = this.mapToEntity(doc);

        const customer = await BookingQueryHelper.getCustomerDetails(
          doc.customer_id.toString(),
        );

        if (customer) {
          entity.customer = {
            id: doc.customer_id.toString(),
            name: customer.name,
            phone: customer.phone || undefined,
          };
        }

        entity.services = await BookingQueryHelper.getBookingServices(
          doc._id.toString(),
        );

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
      const startOfDay = require("../../shared/configs/dayjs")(date)
        .startOf("day")
        .toDate();
      const endOfDay = require("../../shared/configs/dayjs")(date)
        .endOf("day")
        .toDate();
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
    return BookingQueryHelper.hasScheduleOverlap(
      staffId,
      newStart,
      newBarberEnd,
      excludeBookingId,
    );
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
    return BookingQueryHelper.getTopStaffStats(start, end);
  }

  async getRevenueByPeriod(start: Date, end: Date): Promise<number> {
    return BookingQueryHelper.getRevenueStats(start, end);
  }

  async getPopularService(start: Date, end: Date): Promise<any> {
    return BookingQueryHelper.getPopularServiceStats(start, end);
  }

  async autoUpdateNoShow(): Promise<
    { id: string; customerId: string; staffId: string }[]
  > {
    return BookingBusinessHelper.autoUpdateNoShow();
  }

  async findAllByCustomer(customerId: string): Promise<any[]> {
    return BookingBusinessHelper.findAllByCustomerWithServices(customerId);
  }

  async isCustomerActive(customerId: string): Promise<boolean> {
    return BookingBusinessHelper.isCustomerActive(customerId);
  }

  async incrementCustomerViolation(customerId: string): Promise<void> {
    return BookingBusinessHelper.incrementCustomerViolation(customerId);
  }
}
