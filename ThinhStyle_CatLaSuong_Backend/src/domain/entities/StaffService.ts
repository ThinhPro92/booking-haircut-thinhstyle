import { StaffServiceProps } from "./types";

export function createStaffService(
  props: Omit<StaffServiceProps, "id" | "createdAt">,
): StaffServiceProps {
  return {
    createdAt: new Date(),
    ...props,
  };
}

export function toStaffServiceResponse(ss: StaffServiceProps) {
  return {
    id: ss.id,
    staffId: ss.staffId,
    serviceId: ss.serviceId,
    createdAt: ss.createdAt,
  };
}
