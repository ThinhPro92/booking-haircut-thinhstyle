import { Request, Response, NextFunction } from "express";
import { SendOtpUseCase } from "../../../domain/use-cases/auth/SendOtp";
import { VerifyOtpUseCase } from "../../../domain/use-cases/auth/VerifyOtp";
import { IUserRepository } from "../../../application/ports/repositories/IUserRepository";
import { UserRepository } from "../../../infrastructure/repositories/UserRepository";
import { LoginByPasswordUseCase } from "../../../domain/use-cases/auth/LoginByPassword";
import { ChangePasswordUseCase } from "../../../domain/use-cases/auth/ChangePassword";
import { StaffRepository } from "../../../infrastructure/repositories/StaffRepository";
import { RegisterStaffUseCase } from "../../../domain/use-cases/auth/RegisterStaff";

import { ApiError } from "../../../shared/utils/ApiError";

const userRepo: IUserRepository = new UserRepository();
const staffRepo = new StaffRepository();
const sendOtpUseCase = new SendOtpUseCase({ userRepository: userRepo });
const verifyOtpUseCase = new VerifyOtpUseCase({ userRepository: userRepo });
const loginByPasswordUseCase = new LoginByPasswordUseCase({
  userRepository: userRepo,
  staffRepository: staffRepo,
});
const changePasswordUseCase = new ChangePasswordUseCase({
  userRepository: userRepo,
});
const registerStaffUseCase = new RegisterStaffUseCase({
  userRepository: userRepo,
  staffRepository: staffRepo,
});

export const authController = {
  getMe: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new ApiError(401, "Không xác thực được người dùng");
      }

      const user = await userRepo.findById(userId);
      if (!user) {
        throw new ApiError(404, "Người dùng không tồn tại");
      }

      res.status(200).json({ success: true, user });
    } catch (err) {
      next(err);
    }
  },

  sendOtp: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { phone, action } = req.body;
      const result = await sendOtpUseCase.execute(phone, action);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  verifyOtp: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        phone,
        otp,
        action,
        name,
        email,
        password: newPassword,
      } = req.body;

      const { token, user } = await verifyOtpUseCase.execute(
        phone,
        otp,
        action,
        { name, email, newPassword }, 
      );
      res.status(200).json({ success: true, token, user });
    } catch (err) {
      next(err);
    }
  },

  loginByPassword: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { identifier, password } = req.body;
      const { token, user } = await loginByPasswordUseCase.execute(
        identifier,
        password,
      );

      if (user.mustChangePassword) {
        return res.status(200).json({
          success: true,
          mustChangePassword: true,
          message: "Vui lòng đổi mật khẩu trước khi tiếp tục",
          token,
          user,
        });
      }

      res.status(200).json({ success: true, token, user });
    } catch (err) {
      next(err);
    }
  },

  changePassword: async (req: Request, res: Response, next: NextFunction) => {
    try {
   
      const userId = req.user?.id;

      if (!userId) {
        throw new ApiError(401, "Không xác thực được người dùng");
      }

      const { oldPassword, newPassword } = req.body;

      const result = await changePasswordUseCase.execute(
        userId,
        oldPassword,
        newPassword,
      );

      res.status(200).json({
        success: true,
        message: "Đổi mật khẩu thành công",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  },
};
