import { Request, Response, NextFunction } from "express";
import { ApiError } from "../../../shared/utils/ApiError";

/**
 * Middleware phân quyền (RBAC - Role Based Access Control)
 * @param allowedRoles Danh sách các quyền được phép truy cập (ví dụ: 'admin', 'staff')
 */
export const restrictTo = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(
        new ApiError(401, "Bạn cần đăng nhập để thực hiện hành động này"),
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, "Bạn không có quyền truy cập tài nguyên này"),
      );
    }

    next();
  };
};
