import { IUserRepository } from "../../../application/ports/repositories/IUserRepository";
import bcrypt from "bcryptjs";
import { UserProps } from "../../entities/types";
import { ApiError } from "../../../shared/utils/ApiError";

interface ChangePasswordUseCaseDependencies {
  userRepository: IUserRepository;
}

export class ChangePasswordUseCase {
  constructor(private deps: ChangePasswordUseCaseDependencies) {}

  async execute(
    userId: string,
    oldPassword: string | undefined,
    newPassword: string,
  ): Promise<{ message: string }> {
    const user = await this.deps.userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "Không tìm thấy người dùng");
    }

    if (!user.mustChangePassword) {
      if (!oldPassword) {
        throw new ApiError(400, "Cần cung cấp mật khẩu cũ để đổi");
      }

      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) {
        throw new ApiError(401, "Mật khẩu cũ không đúng");
      }
    }

    // Kiểm tra mật khẩu mới
    if (newPassword.length < 6) {
      throw new ApiError(400, "Mật khẩu mới phải ít nhất 6 ký tự");
    }

    const hashedNewPass = await bcrypt.hash(newPassword, 10);

    const updatedUser: UserProps = {
      ...user,
      password: hashedNewPass,
      mustChangePassword: false,
      updatedAt: new Date(),
    };

    await this.deps.userRepository.update(updatedUser);

    return { message: "Đổi mật khẩu thành công" };
  }
}
