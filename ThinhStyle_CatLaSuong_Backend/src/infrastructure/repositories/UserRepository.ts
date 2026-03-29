import { UserProps } from "../../domain/entities/types";
import { UserModel } from "../database/models/User.model";
import { IUserRepository } from "../../application/ports/repositories/IUserRepository";

export class UserRepository implements IUserRepository {
  async findByPhone(phone: string): Promise<UserProps | null> {
    const doc = await UserModel.findOne({ phone }).lean().exec();
    if (!doc) return null;

    return this.mapToEntity(doc);
  }
  async findViolators() {
    const docs = await UserModel.find({
      role: "customer",
      violation_count: { $gt: 0 },
    })
      .sort({ violation_count: -1 })
      .limit(10)
      .exec();

    return docs.map(this.mapToEntity);
  }
  async findByEmail(email: string): Promise<UserProps | null> {
    const doc = await UserModel.findOne({ email }).lean().exec();
    if (!doc) return null;

    return this.mapToEntity(doc);
  }

  async findById(id: string): Promise<UserProps | null> {
    const doc = await UserModel.findById(id).lean().exec();
    if (!doc) return null;

    return this.mapToEntity(doc);
  }

  async create(user: UserProps): Promise<UserProps> {
    const doc = new UserModel({
      name: user.name,
      phone: user.phone,
      email: user.email,
      password: user.password,
      role: user.role,
      violation_count: user.violationCount,
      is_active: user.isActive,
      blacklist_reason: user.blacklistReason,
      must_change_password: user.mustChangePassword,
    });

    await doc.save();
    return this.mapToEntity(doc.toObject());
  }

  async update(user: UserProps): Promise<UserProps> {
    if (!user.id) {
      throw new Error("User ID is required for update");
    }

    const updatedDoc = await UserModel.findByIdAndUpdate(
      user.id,
      {
        name: user.name,
        phone: user.phone,
        email: user.email,
        avatar: user.avatar,
        password: user.password,
        role: user.role,
        violation_count: user.violationCount,
        is_active: user.isActive,
        blacklist_reason: user.blacklistReason,
        must_change_password: user.mustChangePassword,
      },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();

    if (!updatedDoc) {
      throw new Error("User not found");
    }

    return this.mapToEntity(updatedDoc);
  }

  private mapToEntity(doc: any): UserProps {
    return {
      id: doc._id.toString(),
      name: doc.name,
      avatar: doc.avatar || "",
      phone: doc.phone,
      email: doc.email,
      password: doc.password,
      role: doc.role,
      violationCount: doc.violation_count,
      isActive: doc.is_active,
      blacklistReason: doc.blacklist_reason ?? null,
      mustChangePassword: doc.must_change_password,
      createdAt: doc.created_at,
      updatedAt: doc.updated_at,
    };
  }
}
