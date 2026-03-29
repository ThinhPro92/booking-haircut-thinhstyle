import { IStaffServiceRepository } from "../../application/ports/repositories/IStaffServiceRepository";
import { StaffServiceProps } from "../../domain/entities/types";
import { StaffServiceModel } from "../database/models/StaffService.model";

export class StaffServiceRepository implements IStaffServiceRepository {
  async create(staffService: StaffServiceProps): Promise<StaffServiceProps> {
    const exists = await this.exists(
      staffService.staffId,
      staffService.serviceId,
    );
    if (exists) throw new Error("Dịch vụ đã được gán cho nhân viên này");

    const doc = new StaffServiceModel({
      staff_id: staffService.staffId,
      service_id: staffService.serviceId,
    });
    await doc.save();
    return this.mapToEntity(doc.toObject());
  }

  async delete(staffId: string, serviceId: string): Promise<void> {
    await StaffServiceModel.deleteOne({
      staff_id: staffId,
      service_id: serviceId,
    }).exec();
  }

  async findByStaffId(staffId: string): Promise<StaffServiceProps[]> {
    const docs = await StaffServiceModel.find({ staff_id: staffId })
      .lean()
      .exec();
    return docs.map(this.mapToEntity);
  }

  async findByServiceId(serviceId: string): Promise<StaffServiceProps[]> {
    const docs = await StaffServiceModel.find({ service_id: serviceId })
      .lean()
      .exec();
    return docs.map(this.mapToEntity);
  }

  async exists(staffId: string, serviceId: string): Promise<boolean> {
    const count = await StaffServiceModel.countDocuments({
      staff_id: staffId,
      service_id: serviceId,
    }).exec();
    return count > 0;
  }

  private mapToEntity(doc: any): StaffServiceProps {
    return {
      id: doc._id.toString(),
      staffId: doc.staff_id.toString(),
      serviceId: doc.service_id.toString(),
      createdAt: doc.created_at,
    };
  }
}
