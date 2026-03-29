import { IServicePhaseRepository } from "../../application/ports/repositories/IServicePhaseRepository";
import { ServicePhaseProps } from "../../domain/entities/types";
import { ServicePhaseModel } from "../database/models/ServicePhase.model";

export class ServicePhaseRepository implements IServicePhaseRepository {
  async findByServiceId(serviceId: string): Promise<ServicePhaseProps[]> {
    const docs = await ServicePhaseModel.find({ service_id: serviceId })
      .sort({ order_index: 1 })
      .lean()
      .exec();
    return docs.map(this.mapToEntity);
  }

  async findById(id: string): Promise<ServicePhaseProps | null> {
    const doc = await ServicePhaseModel.findById(id).lean().exec();
    if (!doc) return null;
    return this.mapToEntity(doc);
  }

  private mapToEntity(doc: any): ServicePhaseProps {
    return {
      id: doc._id.toString(),
      serviceId: doc.service_id.toString(),
      name: doc.name,
      duration: doc.duration,
      requireBarber: doc.require_barber,
      requireStaff: doc.require_staff,
      orderIndex: doc.order_index,
      createdAt: doc.created_at,
      updatedAt: doc.updated_at,
    };
  }
}
