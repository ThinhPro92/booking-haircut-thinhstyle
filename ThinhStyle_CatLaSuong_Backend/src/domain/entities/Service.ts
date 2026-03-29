import { ServiceProps } from "./types";

export function createService(
  props: Omit<ServiceProps, "id" | "createdAt" | "updatedAt" | "isActive"> & {
    id?: string;
    isActive?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
  },
): ServiceProps {
  const now = new Date();
  return {
    id: props.id,
    categoryId: props.categoryId,
    name: props.name,
    price: props.price,
    totalDuration: props.totalDuration,
    barberDuration: props.barberDuration,
    image: props.image,
    isActive: props.isActive ?? true, // Tránh overwrite cảnh báo
    createdAt: props.createdAt ?? now,
    updatedAt: props.updatedAt ?? now,
  };
}

export function toServiceResponse(service: ServiceProps) {
  return {
    id: service.id,
    categoryId: service.categoryId,
    name: service.name,
    price: service.price,
    image: service.image,
    totalDuration: service.totalDuration,
    barberDuration: service.barberDuration,
    isActive: service.isActive,
    createdAt: service.createdAt,
  };
}
