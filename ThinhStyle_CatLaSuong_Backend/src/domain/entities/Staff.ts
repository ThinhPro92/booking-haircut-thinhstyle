import { StaffProps } from "./types";

export function createStaff(
  props: Omit<StaffProps, "id" | "createdAt" | "isBookable" | "isActive"> & {
    id?: string;
    isBookable?: boolean;
    isActive?: boolean;
    createdAt?: Date;
  },
): StaffProps {
  return {
    id: props.id, // Gán id nếu có
    userId: props.userId,
    role: props.role,
    isBookable: props.isBookable ?? true,
    isActive: props.isActive ?? true,
    createdAt: props.createdAt ?? new Date(),
  };
}
export function toStaffResponse(staff: StaffProps) {
  return {
    id: staff.id,
    userId: staff.userId,
    role: staff.role,
    isBookable: staff.isBookable,
    isActive: staff.isActive,
    createdAt: staff.createdAt,
  };
}
