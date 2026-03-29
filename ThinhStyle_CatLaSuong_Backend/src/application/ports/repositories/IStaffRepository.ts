import { StaffProps } from "../../../domain/entities/types";

export interface IStaffRepository {
  findByUserId(userId: string): Promise<StaffProps | null>;
  findById(staffId: string): Promise<StaffProps | null>;
  findByIdWithUser(
    staffId: string,
  ): Promise<(StaffProps & { name?: string }) | null>;
  findAll(): Promise<StaffProps[]>;
  create(staff: StaffProps): Promise<StaffProps>;
  update(staff: StaffProps): Promise<StaffProps>;
}
