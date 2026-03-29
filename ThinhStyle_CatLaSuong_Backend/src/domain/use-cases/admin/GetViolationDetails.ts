import { IUserRepository } from "../../../application/ports/repositories/IUserRepository";
import { IViolationLogRepository } from "../../../application/ports/repositories/IViolationLogRepository";
import { ApiError } from "../../../shared/utils/ApiError";
import { ViolationLogProps } from "../../entities/types";

interface GetViolationDetailsDependencies {
  userRepo: IUserRepository;
  violationLogRepo: IViolationLogRepository;
}

export class GetViolationDetailsUseCase {
  constructor(private deps: GetViolationDetailsDependencies) {}

  async execute(customerId: string): Promise<{
    violationCount: number;
    isBlacklisted: boolean;
    blacklistReason: string | null;
    logs: ViolationLogProps[];
  }> {
    const customer = await this.deps.userRepo.findById(customerId);
    if (!customer) throw new ApiError(404, "Khách hàng không tồn tại");

    const logs = await this.deps.violationLogRepo.findByCustomerId(customerId);

    return {
      violationCount: customer.violationCount,
      isBlacklisted: !customer.isActive && !!customer.blacklistReason,
      blacklistReason: customer.blacklistReason || null,
      logs,
    };
  }
}
