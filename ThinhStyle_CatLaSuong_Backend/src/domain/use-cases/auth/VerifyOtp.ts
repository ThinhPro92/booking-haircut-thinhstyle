import { IUserRepository } from "../../../application/ports/repositories/IUserRepository";
import { createUser } from "../../entities/User";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import { smsService } from "../../../shared/utils/smsService";
import { ApiError } from "../../../shared/utils/ApiError";
import {
  JWT_EXPIRES_IN,
  JWT_SECRET,
} from "../../../shared/configs/dotenvConfig";

export class VerifyOtpUseCase {
  constructor(private deps: { userRepository: IUserRepository }) {}

  async execute(
    phone: string,
    otp: string,
    action: "register" | "login" | "reset_password",
    extraData?: { name?: string; email?: string; newPassword?: string },
  ): Promise<{ token: string; user: any }> {
    //  Verify OTP qua smsService
    const isValid = smsService.verify(phone, otp, action);
    if (!isValid)
      throw new ApiError(401, "Mã OTP không hợp lệ hoặc đã hết hạn");

    let user = await this.deps.userRepository.findByPhone(phone);

    if (action === "register") {
      if (!user) {
        const randomPass = uuidv4().slice(0, 12);
        const hashed = await bcrypt.hash(randomPass, 10);
        const userData = createUser({
          name: extraData?.name || "Khách hàng mới",
          phone,
          email: extraData?.email,
          password: hashed,
          role: "customer",
          isActive: true,
        });
        user = await this.deps.userRepository.create(userData);
      } else {
        user.isActive = true;
        if (extraData?.name) user.name = extraData.name;
        if (extraData?.email) user.email = extraData.email;
        await this.deps.userRepository.update(user);
      }
    } else if (action === "login") {
      if (!user) throw new ApiError(404, "Tài khoản không tồn tại");
    } else if (action === "reset_password") {
      if (!user) throw new ApiError(404, "Tài khoản không tồn tại");
      if (!extraData?.newPassword) throw new ApiError(400, "Cần mật khẩu mới");
      user.password = await bcrypt.hash(extraData.newPassword, 10);
      user.mustChangePassword = false;
      await this.deps.userRepository.update(user);
    }

    if (!user || !user.isActive)
      throw new ApiError(500, "Lỗi kích hoạt tài khoản");

    const token = jwt.sign(
      { id: user.id, role: user.role, phone: user.phone },
      JWT_SECRET as string,
      { expiresIn: JWT_EXPIRES_IN as any },
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    };
  }
}
