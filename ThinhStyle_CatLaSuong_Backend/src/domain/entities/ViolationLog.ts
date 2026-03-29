import { ViolationLogProps } from "./types";

export function createViolationLog(
  props: Omit<ViolationLogProps, "id" | "createdAt">,
): ViolationLogProps {
  return {
    createdAt: new Date(),
    ...props,
  };
}

export function toViolationLogResponse(log: ViolationLogProps) {
  return {
    id: log.id,
    customerId: log.customerId,
    bookingId: log.bookingId,
    type: log.type,
    reason: log.reason,
    violationCountAdded: log.violationCountAdded,
    createdAt: log.createdAt,
  };
}
