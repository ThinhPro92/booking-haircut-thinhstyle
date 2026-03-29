import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../../../shared/configs/dotenvConfig";
import { ApiError } from "../../../shared/utils/ApiError";
import { IUserRepository } from "../../../application/ports/repositories/IUserRepository";
import { UserRepository } from "../../../infrastructure/repositories/UserRepository";

// Không cần định nghĩa AuthenticatedRequest ở đây nữa nếu bạn giữ file express.d.ts
const userRepo: IUserRepository = new UserRepository();

export const authenticateJWT = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) throw new ApiError(401, "No Header");

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET as string) as any;

    console.log("--- DEBUG AUTH ---");
    console.log("Decoded ID:", decoded.id);

    const user = await userRepo.findById(decoded.id);

    if (!user) {
      console.log("=> Không tìm thấy User trong DB với ID:", decoded.id);
      throw new ApiError(401, "Người dùng không tồn tại");
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
      phone: decoded.phone,
    };

    next();
  } catch (err: any) {
    console.log("AUTH ERROR:", err.message);
    next(new ApiError(401, err.message || "Unauthorized"));
  }
};
