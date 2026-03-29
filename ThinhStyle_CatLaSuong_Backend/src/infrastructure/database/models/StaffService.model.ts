import { Schema, model, Document, Types } from "mongoose";

export interface IStaffServiceDocument extends Document {
  staff_id: Types.ObjectId;
  service_id: Types.ObjectId;
  created_at: Date;
}

const staffServiceSchema = new Schema<IStaffServiceDocument>(
  {
    staff_id: {
      type: Schema.Types.ObjectId,
      ref: "Staff",
      required: true,
    },
    service_id: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  },
);

staffServiceSchema.index({ staff_id: 1, service_id: 1 }, { unique: true });

export const StaffServiceModel = model<IStaffServiceDocument>(
  "StaffService",
  staffServiceSchema,
);
