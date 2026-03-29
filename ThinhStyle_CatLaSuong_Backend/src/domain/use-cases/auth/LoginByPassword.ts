import { IUserRepository } from "../../../application/ports/repositories/IUserRepository";
import { IStaffRepository } from "../../../application/ports/repositories/IStaffRepository";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ApiError } from "../../../shared/utils/ApiError";
import {
  JWT_EXPIRES_IN,
  JWT_SECRET,
} from "../../../shared/configs/dotenvConfig";

interface LoginByPasswordUseCaseDependencies {
  userRepository: IUserRepository;
  staffRepository: IStaffRepository;
}

export class LoginByPasswordUseCase {
  constructor(private deps: LoginByPasswordUseCaseDependencies) {}

  async execute(
    identifier: string,
    password: string,
  ): Promise<{ token: string; user: any }> {
    let user;

    const isEmail = identifier.includes("@");

    if (isEmail) {
      user = await this.deps.userRepository.findByEmail(identifier);
    } else {
      user = await this.deps.userRepository.findByPhone(identifier);
    }

    if (!user) {
      throw new ApiError(401, "Thông tin đăng nhập hoặc mật khẩu không đúng");
    }

    if (!user.isActive) {
      throw new ApiError(403, "Tài khoản của bạn hiện đang bị khóa");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new ApiError(401, "Thông tin đăng nhập hoặc mật khẩu không đúng");
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        phone: user.phone || "",
        email: user.email || "",
      },
      JWT_SECRET as string,
      { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] },
    );

    let staffId = null;

    if (user.role === "staff" && user.id) {
      const staff = await this.deps.staffRepository.findByUserId(user.id);
      staffId = staff ? staff.id : null;
    }

    const safeUser = {
      id: user.id,
      staffId: staffId,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
      createdAt: user.createdAt,
    };

    return { token, user: safeUser };
  }
}
