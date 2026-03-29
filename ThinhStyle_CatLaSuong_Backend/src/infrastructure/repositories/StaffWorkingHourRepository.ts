import { IStaffWorkingHourRepository } from "../../application/ports/repositories/IStaffWorkingHourRepository";
import { StaffWorkingHourProps } from "../../domain/entities/types";
import { StaffWorkingHourModel } from "../database/models/StaffWorkingHour.model";

export class StaffWorkingHourRepository implements IStaffWorkingHourRepository {
  async create(hour: StaffWorkingHourProps): Promise<StaffWorkingHourProps> {
    const doc = new StaffWorkingHourModel({
      staff_id: hour.staffId,
      day_of_week: hour.dayOfWeek,
      start_time: hour.startTime,
      end_time: hour.endTime,
      is_day_off: hour.isDayOff,
    });
    await doc.save();
    return this.mapToEntity(doc);
  }
  async findByStaffId(staffId: string): Promise<StaffWorkingHourProps[]> {
    const docs = await StaffWorkingHourModel.find({ staff_id: staffId })
      .sort({ day_of_week: 1 }) // 0 (CN) -> 6 (T7)
      .lean()
      .exec();

    return docs.map((doc) => this.mapToEntity(doc));
  }

  async findByStaffIdAndDay(
    staffId: string,
    dayOfWeek: number,
  ): Promise<StaffWorkingHourProps | null> {
    const doc = await StaffWorkingHourModel.findOne({
      staff_id: staffId,
      day_of_week: dayOfWeek,
    })
      .lean()
      .exec();

    if (!doc) return null;
    return this.mapToEntity(doc);
  }

  async deleteByStaffAndDay(staffId: string, dayOfWeek: number): Promise<void> {
    await StaffWorkingHourModel.deleteOne({
      staff_id: staffId,
      day_of_week: dayOfWeek,
    }).exec();
  }

  private mapToEntity(doc: any): StaffWorkingHourProps {
    return {
      id: doc._id.toString(),
      staffId: doc.staff_id.toString(),
      dayOfWeek: doc.day_of_week,
      startTime: doc.start_time,
      endTime: doc.end_time,
      isDayOff: doc.is_day_off,
      createdAt: doc.created_at,
    };
  }
}
