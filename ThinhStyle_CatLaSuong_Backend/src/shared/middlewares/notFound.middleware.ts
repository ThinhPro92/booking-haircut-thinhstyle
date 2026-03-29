import { Request, Response } from "express";
import { ApiError } from "../utils/ApiError";

/**
 * Middleware xử lý route không tồn tại
 * Luôn đặt SAU tất cả routes
 */
export const notFound = (req: Request, res: Response): never => {
  throw new ApiError(404, `Route ${req.originalUrl} not found`);
};
