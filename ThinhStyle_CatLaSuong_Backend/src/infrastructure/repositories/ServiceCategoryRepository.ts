import { IServiceCategoryRepository } from "../../application/ports/repositories/IServiceCategoryRepository";
import { createServiceCategory } from "../../domain/entities/ServiceCategory";
import { ServiceCategoryProps } from "../../domain/entities/types";
import { ServiceCategoryModel } from "../database/models/ServiceCategory.model";

export class ServiceCategoryRepository implements IServiceCategoryRepository {
  async findById(id: string): Promise<ServiceCategoryProps | null> {
    const doc = await ServiceCategoryModel.findById(id).lean().exec();
    if (!doc) return null;
    return this.mapToEntity(doc);
  }

  async findByName(name: string): Promise<ServiceCategoryProps | null> {
    const doc = await ServiceCategoryModel.findOne({
      name: { $regex: new RegExp(`^${name}$`, "i") },
    })
      .lean()
      .exec();

    if (!doc) return null;

    // ✅ Dùng mapToEntity để convert từ DB format sang Domain format
    return this.mapToEntity(doc);
  }

  async findAllActive(): Promise<ServiceCategoryProps[]> {
    const docs = await ServiceCategoryModel.find({ is_active: true })
      .sort({ order_index: 1 })
      .lean()
      .exec();
    return docs.map(this.mapToEntity);
  }

  async findAll(): Promise<ServiceCategoryProps[]> {
    const docs = await ServiceCategoryModel.find()
      .sort({ order_index: 1 })
      .lean()
      .exec();
    return docs.map(this.mapToEntity);
  }

  async create(category: ServiceCategoryProps): Promise<ServiceCategoryProps> {
    const doc = new ServiceCategoryModel({
      name: category.name,
      is_active: category.isActive,
      order_index: category.orderIndex,
    });
    await doc.save();
    return this.mapToEntity(doc.toObject());
  }

  async update(category: ServiceCategoryProps): Promise<ServiceCategoryProps> {
    if (!category.id) throw new Error("Category ID required");
    const updated = await ServiceCategoryModel.findByIdAndUpdate(
      category.id,
      {
        name: category.name,
        order_index: category.orderIndex,
      },
      { new: true },
    )
      .lean()
      .exec();
    if (!updated) throw new Error("Category not found");
    return this.mapToEntity(updated);
  }

  async toggleActive(
    id: string,
    isActive: boolean,
  ): Promise<ServiceCategoryProps> {
    const updated = await ServiceCategoryModel.findByIdAndUpdate(
      id,
      { is_active: isActive },
      { new: true },
    )
      .lean()
      .exec();
    if (!updated) throw new Error("Category not found");
    return this.mapToEntity(updated);
  }

  private mapToEntity(doc: any): ServiceCategoryProps {
    return createServiceCategory({
      id: doc._id.toString(),
      name: doc.name,
      isActive: doc.is_active,
      orderIndex: doc.order_index,
      createdAt: doc.created_at,
      updatedAt: doc.updated_at,
    });
  }
}
