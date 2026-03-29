import { IBookingPhaseRepository } from "../../application/ports/repositories/IBookingPhaseRepository";
import { BookingPhaseProps } from "../../domain/entities/types";
import { BookingPhaseModel } from "../database/models/BookingPhase.model";

export class BookingPhaseRepository implements IBookingPhaseRepository {
  async createMany(phases: Omit<BookingPhaseProps, "id">[]): Promise<void> {
    const docs = phases.map((p) => ({
      booking_id: p.bookingId,
      service_phase_id: p.servicePhaseId,
      start_time: p.startTime,
      end_time: p.endTime,
      assigned_staff: p.assignedStaffId,
    }));
    await BookingPhaseModel.insertMany(docs);
  }
}
