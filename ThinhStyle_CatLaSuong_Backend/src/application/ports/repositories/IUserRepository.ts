import { UserProps } from "../../../domain/entities/types";

export interface IUserRepository {
  findByPhone(phone: string): Promise<UserProps | null>;
  findByEmail(email: string): Promise<UserProps | null>;
  findById(id: string): Promise<UserProps | null>;
  create(user: UserProps): Promise<UserProps>;
  update(user: UserProps): Promise<UserProps>;
}
