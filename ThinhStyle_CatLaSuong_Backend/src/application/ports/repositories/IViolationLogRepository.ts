import { ViolationLogProps } from "../../../domain/entities/types";

export interface IViolationLogRepository {
  create(log: ViolationLogProps): Promise<ViolationLogProps>;
  findByCustomerId(customerId: string): Promise<ViolationLogProps[]>;
}
