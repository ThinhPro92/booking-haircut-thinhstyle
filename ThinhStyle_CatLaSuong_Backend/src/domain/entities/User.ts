import { UserProps, UserRole } from "./types";

export function createUser(
  props: Partial<UserProps> & { role: UserRole },
): UserProps {
  const now = new Date();
  return {
    violationCount: 0,
    isActive: true,
    mustChangePassword: props.role !== "customer",
    createdAt: now,
    updatedAt: now,
    ...props,
  } as UserProps;
}

export function toUserResponse(user: UserProps) {
  const { password, ...safeUser } = user;
  return safeUser;
}
