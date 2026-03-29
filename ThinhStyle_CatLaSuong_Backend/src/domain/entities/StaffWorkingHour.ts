import { StaffWorkingHourProps } from "./types";

export function createStaffWorkingHour(
  props: Omit<StaffWorkingHourProps, "id" | "createdAt">,
): StaffWorkingHourProps {
  return {
    createdAt: new Date(),
    ...props,
  };
}
