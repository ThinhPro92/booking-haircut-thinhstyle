import { IReviewRepository } from "../../../application/ports/repositories/IReviewRepository";
import { IBlogRepository } from "../../../application/ports/repositories/IBlogRepository";
import { IServiceCategoryRepository } from "../../../application/ports/repositories/IServiceCategoryRepository";
import { IServiceRepository } from "../../../application/ports/repositories/IServiceRepository";
import { toReviewResponse } from "../../entities/Review";
import { toBlogResponse } from "../../entities/Blog";
import { toServiceCategoryResponse } from "../../entities/ServiceCategory";
import { toServiceResponse } from "../../entities/Service";

interface GetPublicHomeDataDependencies {
  reviewRepo: IReviewRepository;
  blogRepo: IBlogRepository;
  categoryRepo: IServiceCategoryRepository;
  serviceRepo: IServiceRepository;
}

export class GetPublicHomeDataUseCase {
  constructor(private deps: GetPublicHomeDataDependencies) {}

  async execute() {
    const [reviews, blogs, categories, services] = await Promise.all([
      this.deps.reviewRepo.findPublicReviews(),
      this.deps.blogRepo.findAllActive(),
      this.deps.categoryRepo.findAllActive(),
      this.deps.serviceRepo.findAllActive(),
    ]);

    return {
      publicReviews: reviews
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 5)
        .map(toReviewResponse),
      activeBlogs: blogs
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 3)
        .map(toBlogResponse),
      activeCategories: categories.map(toServiceCategoryResponse),
      activeServices: services.map(toServiceResponse),
    };
  }
}
