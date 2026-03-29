import { ZodType, ZodError, z } from "zod";
import { Request, Response, NextFunction } from "express";

/**
 * Định nghĩa một interface linh hoạt hơn cho Schema
 */
interface RequestValidators {
  body?: ZodType<any>;
  query?: ZodType<any>;
  params?: ZodType<any>;
}

export const validate =
  (validators: RequestValidators | ZodType<any>) =>
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Trường hợp 1: Truyền vào một Zod Schema trực tiếp (Mặc định validate Body)
      if (
        validators instanceof z.ZodObject ||
        validators instanceof z.ZodType
      ) {
        req.body = validators.parse(req.body);
      }
      // Trường hợp 2: Truyền vào object chứa body, query, hoặc params riêng biệt
      else {
        const v = validators as RequestValidators;
        if (v.body) req.body = v.body.parse(req.body);
        if (v.query) req.query = v.query.parse(req.query);
        if (v.params) req.params = v.params.parse(req.params);
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          message: "Validation failed",
          errors: error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        });
        return;
      }
      next(error);
    }
  };
