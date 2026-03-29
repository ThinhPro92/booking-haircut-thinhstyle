import { StaffServiceProps } from "../../../domain/entities/types";

export interface IStaffServiceRepository {
  create(staffService: StaffServiceProps): Promise<StaffServiceProps>;
  delete(staffId: string, serviceId: string): Promise<void>;
  findByStaffId(staffId: string): Promise<StaffServiceProps[]>;
  findByServiceId(serviceId: string): Promise<StaffServiceProps[]>;
  // Optional: check nếu đã gán chưa
  exists(staffId: string, serviceId: string): Promise<boolean>;
}
