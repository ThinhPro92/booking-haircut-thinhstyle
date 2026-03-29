import { IStaffRepository } from "../../application/ports/repositories/IStaffRepository";
import { createStaff } from "../../domain/entities/Staff";
import { StaffProps } from "../../domain/entities/types";
import { StaffModel } from "../database/models/Staff.model";

export class StaffRepository implements IStaffRepository {
  async findAll(): Promise<(StaffProps & { name: string; avatar?: string })[]> {
    const docs = await StaffModel.find()
      .populate("user_id", "name avatar")
      .lean()
      .exec();

    return docs.map((doc: any) => {
      return {
        ...this.mapToEntity(doc),
        name: doc.user_id?.name || "N/A",
        avatar: doc.user_id?.avatar || "",
      };
    });
  }
  async findByIdWithUser(
    staffId: string,
  ): Promise<(StaffProps & { name?: string }) | null> {
    const doc = await StaffModel.findById(staffId)
      .populate("user_id", "name")
      .lean()
      .exec();

    if (!doc) return null;

    const populatedUser = doc.user_id as any;

    const entity = this.mapToEntity(doc);

    return {
      ...entity,
      name: populatedUser?.name,
    };
  }
  async findByUserId(userId: string): Promise<StaffProps | null> {
    const doc = await StaffModel.findOne({ user_id: userId }).lean().exec();
    if (!doc) return null;
    return this.mapToEntity(doc);
  }

  async findById(staffId: string): Promise<StaffProps | null> {
    const doc = await StaffModel.findById(staffId).lean().exec();
    if (!doc) return null;
    return this.mapToEntity(doc);
  }

  async create(staff: StaffProps): Promise<StaffProps> {
    const doc = new StaffModel({
      user_id: staff.userId,
      role: staff.role,
      is_bookable: staff.isBookable,
      is_active: staff.isActive,
    });

    await doc.save();
    return this.mapToEntity(doc.toObject());
  }

  async update(staff: StaffProps): Promise<StaffProps> {
    if (!staff.id) throw new Error("Staff ID is required for update");
    const updatedDoc = await StaffModel.findByIdAndUpdate(
      staff.id,
      {
        role: staff.role,
        is_bookable: staff.isBookable,
        is_active: staff.isActive,
      },
      { new: true },
    )
      .lean()
      .exec();

    if (!updatedDoc) throw new Error("Staff not found");
    return this.mapToEntity(updatedDoc);
  }

  private mapToEntity(doc: any): StaffProps {
    return createStaff({
      id: doc._id.toString(),
      userId: doc.user_id?._id?.toString() || doc.user_id?.toString(),
      role: doc.role,
      isBookable: doc.is_bookable,
      isActive: doc.is_active,
      createdAt: doc.created_at,
    });
  }
}
