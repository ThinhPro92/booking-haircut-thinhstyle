import { Request, Response, NextFunction } from "express";
import { GetPublicHomeDataUseCase } from "../../../domain/use-cases/public/GetPublicHomeData";
import { ReviewRepository } from "../../../infrastructure/repositories/ReviewRepository";
import { BlogRepository } from "../../../infrastructure/repositories/BlogRepository";
import { ServiceCategoryRepository } from "../../../infrastructure/repositories/ServiceCategoryRepository";
import { ServiceRepository } from "../../../infrastructure/repositories/ServiceRepository";

const publicHomeDataUseCase = new GetPublicHomeDataUseCase({
  reviewRepo: new ReviewRepository(),
  blogRepo: new BlogRepository(),
  categoryRepo: new ServiceCategoryRepository(),
  serviceRepo: new ServiceRepository(),
});

export const publicController = {
  getHomeData: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await publicHomeDataUseCase.execute();
      res.json({
        success: true,
        data,
      });
    } catch (err) {
      next(err);
    }
  },
};
