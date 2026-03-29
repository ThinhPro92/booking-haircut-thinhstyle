import { Schema, model, Document, Types } from "mongoose";

export interface IStaffWorkingHourDocument extends Document {
  staff_id: Types.ObjectId;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_day_off: boolean;
  created_at: Date;
}

const staffWorkingHourSchema = new Schema<IStaffWorkingHourDocument>(
  {
    staff_id: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    day_of_week: { type: Number, min: 0, max: 6, required: true },
    start_time: { type: String, required: true },
    end_time: { type: String, required: true },
    is_day_off: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } },
);

staffWorkingHourSchema.index({ staff_id: 1, day_of_week: 1 });

export const StaffWorkingHourModel = model<IStaffWorkingHourDocument>(
  "StaffWorkingHour",
  staffWorkingHourSchema,
);
