import { IUserRepository } from "../../../application/ports/repositories/IUserRepository";
import { ApiError } from "../../../shared/utils/ApiError";
import { UserProps } from "../../entities/types";
import { createUser } from "../../entities/User";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

interface RegisterCustomerUseCaseDependencies {
  userRepository: IUserRepository;
}

export class RegisterCustomerUseCase {
  constructor(private deps: RegisterCustomerUseCaseDependencies) {}

  async execute(
    phone: string,
    name?: string,
    email?: string,
  ): Promise<UserProps> {
    const existingUser = await this.deps.userRepository.findByPhone(phone);
    if (existingUser) {
      throw new ApiError(409, "Số điện thoại đã được đăng ký");
    }

    if (email) {
      const existingEmail = await this.deps.userRepository.findByEmail(email);
      if (existingEmail) throw new ApiError(409, "Email đã được sử dụng");
    }

    const randomPass = uuidv4().slice(0, 12);
    const hashedPassword = await bcrypt.hash(randomPass, 10);

    const userData = createUser({
      name: name || "Khách hàng mới",
      phone,
      email: email || undefined,
      password: hashedPassword,
      role: "customer",
      mustChangePassword: false,
      isActive: false,
    });

    return await this.deps.userRepository.create(userData);
  }
}
