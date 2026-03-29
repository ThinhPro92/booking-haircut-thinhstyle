import { IBookingServiceRepository } from "../../application/ports/repositories/IBookingServiceRepository";
import { BookingServiceProps } from "../../domain/entities/types";
import { BookingServiceModel } from "../database/models/BookingService.model";

export class BookingServiceRepository implements IBookingServiceRepository {
  async createMany(bookingId: string, serviceIds: string[]): Promise<void> {
    const docs = serviceIds.map((serviceId) => ({
      booking_id: bookingId,
      service_id: serviceId,
    }));
    await BookingServiceModel.insertMany(docs);
  }
  async findByBookingId(bookingId: string): Promise<BookingServiceProps[]> {
    const docs = await BookingServiceModel.find({ booking_id: bookingId })
      .lean()
      .exec();
    return docs.map((doc) => ({
      id: doc._id.toString(),
      bookingId: doc.booking_id.toString(),
      serviceId: doc.service_id.toString(),
    }));
  }
}
