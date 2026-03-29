import { UserProps } from "../../domain/entities/types"; // Đường dẫn tới file chứa type User của bạn
import * as express from "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: string;
        phone: string;
      };
    }
  }
}
