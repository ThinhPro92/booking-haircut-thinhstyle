import { ServiceCategoryProps } from "./types";

export function createServiceCategory(
  props: Omit<
    ServiceCategoryProps,
    "id" | "createdAt" | "updatedAt" | "isActive" | "orderIndex"
  > & {
    id?: string;
    isActive?: boolean;
    orderIndex?: number;
    createdAt?: Date;
    updatedAt?: Date;
  },
): ServiceCategoryProps {
  const now = new Date();
  return {
    id: props.id,
    name: props.name,
    isActive: props.isActive ?? true,
    orderIndex: props.orderIndex ?? 0,
    createdAt: props.createdAt ?? now,
    updatedAt: props.updatedAt ?? now,
  };
}

export function toServiceCategoryResponse(category: ServiceCategoryProps) {
  return {
    id: category.id,
    name: category.name,
    isActive: category.isActive,
    orderIndex: category.orderIndex,
    createdAt: category.createdAt,
  };
}
