import { IBookingLogRepository } from "../../application/ports/repositories/IBookingLogRepository";
import { BookingLogProps } from "../../domain/entities/types";
import { BookingLogModel } from "../database/models/BookingLog.model";

export class BookingLogRepository implements IBookingLogRepository {
  async create(log: BookingLogProps): Promise<BookingLogProps> {
    const doc = new BookingLogModel({
      booking_id: log.bookingId,
      action: log.action,
      note: log.note,
      created_by: log.createdBy,
    });
    await doc.save();
    return this.mapToEntity(doc.toObject());
  }

  async findByBookingId(bookingId: string): Promise<BookingLogProps[]> {
    const docs = await BookingLogModel.find({ booking_id: bookingId })
      .sort({ created_at: -1 })
      .lean()
      .exec();
    return docs.map(this.mapToEntity);
  }

  private mapToEntity(doc: any): BookingLogProps {
    return {
      id: doc._id.toString(),
      bookingId: doc.booking_id.toString(),
      action: doc.action,
      note: doc.note,
      createdBy: doc.created_by.toString(),
      createdAt: doc.created_at, // Lấy từ timestamps của Mongoose
    };
  }
}
