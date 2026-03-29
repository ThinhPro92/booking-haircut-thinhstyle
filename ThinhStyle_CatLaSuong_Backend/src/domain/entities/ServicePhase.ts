import { ServicePhaseProps } from "./types";

export function createServicePhase(
  props: Omit<ServicePhaseProps, "id" | "createdAt" | "updatedAt">,
): ServicePhaseProps {
  const now = new Date();
  return {
    ...props,
    createdAt: now,
    updatedAt: now,
    orderIndex: props.orderIndex ?? 0,
  };
}

export function toServicePhaseResponse(phase: ServicePhaseProps) {
  return {
    id: phase.id,
    serviceId: phase.serviceId,
    name: phase.name,
    duration: phase.duration,
    requireBarber: phase.requireBarber,
    requireStaff: phase.requireStaff,
    orderIndex: phase.orderIndex,
  };
}
