import { IViolationLogRepository } from "../../application/ports/repositories/IViolationLogRepository";
import { ViolationLogProps } from "../../domain/entities/types";
import { createViolationLog } from "../../domain/entities/ViolationLog";
import { ViolationLogModel } from "../database/models/ViolationLog.model";

export class ViolationLogRepository implements IViolationLogRepository {
  async create(log: ViolationLogProps): Promise<ViolationLogProps> {
    const doc = new ViolationLogModel({
      customer_id: log.customerId,
      booking_id: log.bookingId,
      type: log.type,
      reason: log.reason,
      violation_count_added: log.violationCountAdded,
    });
    await doc.save();
    return this.mapToEntity(doc.toObject());
  }

  async findByCustomerId(customerId: string): Promise<ViolationLogProps[]> {
    const docs = await ViolationLogModel.find({ customer_id: customerId })
      .sort({ created_at: -1 })
      .lean()
      .exec();
    return docs.map(this.mapToEntity);
  }

  private mapToEntity(doc: any): ViolationLogProps {
    return {
      id: doc._id.toString(),
      customerId: doc.customer_id.toString(),
      bookingId: doc.booking_id?.toString(),
      type: doc.type,
      reason: doc.reason,
      violationCountAdded: doc.violation_count_added,
      createdAt: doc.created_at,
    };
  }
}
