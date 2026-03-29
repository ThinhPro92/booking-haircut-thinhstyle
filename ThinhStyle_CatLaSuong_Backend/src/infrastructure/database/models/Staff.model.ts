import { Schema, model, Document, Types } from "mongoose";

export interface IStaffDocument extends Document {
  user_id: Types.ObjectId;
  role: "barber" | "assistant" | "admin";
  is_bookable: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

const staffSchema = new Schema<IStaffDocument>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    role: {
      type: String,
      enum: ["barber", "assistant", "admin"],
      required: true,
    },
    is_bookable: { type: Boolean, default: true },
    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  },
);

export const StaffModel = model<IStaffDocument>("Staff", staffSchema);
