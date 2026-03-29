import { IUserRepository } from "../../../application/ports/repositories/IUserRepository";
import { ApiError } from "../../../shared/utils/ApiError";
import { smsService } from "../../../shared/utils/smsService";

export class SendOtpUseCase {
  constructor(private deps: { userRepository: IUserRepository }) {}

  async execute(
    phone: string,
    action: "register" | "login" | "reset_password",
  ): Promise<{ message: string }> {
    const user = await this.deps.userRepository.findByPhone(phone);

    if (action === "register" && user)
      throw new ApiError(409, "Số điện thoại đã được đăng ký");

    if ((action === "login" || action === "reset_password") && !user)
      throw new ApiError(404, "Số điện thoại chưa đăng ký");

    if (user && !user.isActive) throw new ApiError(403, "Tài khoản bị khóa");

    // 2. RATE LIMITING: Chống spam (Cooldown 60s)
    const lastOtp = smsService.getLatest(phone, action);
    if (lastOtp) {
      const COOLDOWN_TIME = 60 * 1000;
      const elapsed = Date.now() - lastOtp.createdAt;
      if (elapsed < COOLDOWN_TIME) {
        throw new ApiError(
          429,
          `Vui lòng thử lại sau ${Math.ceil((COOLDOWN_TIME - elapsed) / 1000)} giây`,
        );
      }
    }

    await smsService.generateAndSend(phone, action);

    return {
      message: "Mã OTP đã được gửi đến số điện thoại của bạn",
    };
  }
}
