import { IUserRepository } from "../../../application/ports/repositories/IUserRepository";
import { ApiError } from "../../../shared/utils/ApiError";

export class BlacklistCustomerUseCase {
  constructor(private deps: { userRepo: IUserRepository }) {}

  async execute(customerId: string, reason: string, isBlacklist: boolean) {
    const user = await this.deps.userRepo.findById(customerId);
    if (!user) throw new ApiError(404, "Người dùng không tồn tại");

    const updatedUser = {
      ...user,
      isActive: !isBlacklist,
      blacklistReason: isBlacklist ? reason : null,
      updatedAt: new Date(),
    };

    return await this.deps.userRepo.update(updatedUser);
  }
}
