import { ServiceModel } from "../database/models/Service.model";

import { IServiceRepository } from "../../application/ports/repositories/IServiceRepository";
import { ServiceProps } from "../../domain/entities/types";
import { createService } from "../../domain/entities/Service";

export class ServiceRepository implements IServiceRepository {
  async findById(id: string): Promise<ServiceProps | null> {
    const doc = await ServiceModel.findById(id).lean().exec();
    return doc ? this.mapToEntity(doc) : null;
  }
  async findAll(includeDeleted: boolean = false): Promise<ServiceProps[]> {
    const query = includeDeleted ? {} : { is_deleted: { $ne: true } };
    const docs = await ServiceModel.find(query).lean().exec();
    return docs.map((doc) => this.mapToEntity(doc));
  }
  async findByCategoryId(categoryId: string): Promise<ServiceProps[]> {
    const docs = await ServiceModel.find({
      category_id: categoryId,

      is_deleted: { $ne: true },
    })
      .lean()
      .exec();
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async findAllActive(): Promise<ServiceProps[]> {
    const docs = await ServiceModel.find({ is_active: true }).lean().exec();
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async create(service: ServiceProps): Promise<ServiceProps> {
    const doc = new ServiceModel({
      category_id: service.categoryId,
      name: service.name,
      price: service.price,
      image: service.image,
      total_duration: service.totalDuration,
      barber_duration: service.barberDuration,
      is_active: service.isActive,
    });
    await doc.save();
    return this.mapToEntity(doc.toObject());
  }

  async update(service: ServiceProps): Promise<ServiceProps> {
    if (!service.id) throw new Error("Service ID required");
    const updated = await ServiceModel.findByIdAndUpdate(
      service.id,
      {
        is_deleted: (service as any).isDeleted ?? false,
        category_id: service.categoryId,
        name: service.name,
        price: service.price,
        image: service.image,
        total_duration: service.totalDuration,
        barber_duration: service.barberDuration,
        is_active: service.isActive,
      },
      { new: true },
    )
      .lean()
      .exec();
    if (!updated) throw new Error("Service not found");
    return this.mapToEntity(updated);
  }
  async deleteSoft(id: string): Promise<void> {
    await ServiceModel.findByIdAndUpdate(id, {
      is_active: false,
      is_deleted: true,
    });
  }

  async restore(id: string): Promise<void> {
    await ServiceModel.findByIdAndUpdate(id, {
      is_active: true,
      is_deleted: false,
    });
  }
  private mapToEntity(doc: any): ServiceProps {
    return createService({
      id: doc._id.toString(),
      categoryId: doc.category_id.toString(),
      name: doc.name,
      price: doc.price,
      image: doc.image,
      totalDuration: doc.total_duration,
      barberDuration: doc.barber_duration,
      isActive: doc.is_active,
      createdAt: doc.created_at,
      updatedAt: doc.updated_at,
    });
  }
}
