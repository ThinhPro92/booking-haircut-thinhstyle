import { IUserRepository } from "../../../application/ports/repositories/IUserRepository";
import { IStaffRepository } from "../../../application/ports/repositories/IStaffRepository";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { createUser } from "../../entities/User";
import { createStaff } from "../../entities/Staff";
import { UserProps } from "../../entities/types";
import { StaffProps } from "../../entities/types";
import { ApiError } from "../../../shared/utils/ApiError";

interface RegisterStaffUseCaseDependencies {
  userRepository: IUserRepository;
  staffRepository: IStaffRepository;
}

export class RegisterStaffUseCase {
  constructor(private deps: RegisterStaffUseCaseDependencies) {}

  async execute(
    adminId: string,
    email: string,
    name: string,
    staffRole: "barber" | "assistant" | "admin",
    avatarUrl?: string,
  ): Promise<{ user: Partial<UserProps>; staff: StaffProps }> {
    // 1. Kiểm tra email trùng
    const existing = await this.deps.userRepository.findByEmail(email);
    if (existing) {
      throw new ApiError(409, "Email đã được sử dụng");
    }

    const randomPass = "123456";
    const hashed = await bcrypt.hash(randomPass, 10);

    const userData = createUser({
      name,
      email,
      password: hashed,
      role: "staff",
      avatar: avatarUrl,
      mustChangePassword: true,
    });

    const createdUser = await this.deps.userRepository.create(userData);

    const staffData = createStaff({
      userId: createdUser.id!,
      role: staffRole,
    });

    const createdStaff = await this.deps.staffRepository.create(staffData);

    console.log(
      `[Admin tạo staff] Email: ${email} | Pass tạm: ${randomPass} | Role nghiệp vụ: ${staffRole} | Phải đổi pass lần đầu`,
    );

    return {
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
        mustChangePassword: createdUser.mustChangePassword,
      },
      staff: createdStaff,
    };
  }
}
