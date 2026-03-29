import { IReviewRepository } from "../../../application/ports/repositories/IReviewRepository";
import { ReviewProps } from "../../../domain/entities/types";

interface GetAllReviewsDependencies {
  reviewRepo: IReviewRepository;
}

export class GetAllReviewsUseCase {
  constructor(private deps: GetAllReviewsDependencies) {}

  async execute(
    options: {
      rating?: ("bad" | "normal" | "good")[];
      isPublic?: boolean;
      bookingId?: string;
      customerId?: string;
      limit?: number;
      skip?: number;
    } = {},
  ): Promise<{ reviews: ReviewProps[]; total: number }> {
    const {
      rating,
      isPublic,
      bookingId,
      customerId,
      limit = 20,
      skip = 0,
    } = options;

    const filter: any = {};

    if (rating && rating.length > 0) filter.rating = rating;
    if (isPublic !== undefined) filter.isPublic = isPublic;
    if (bookingId) filter.bookingId = bookingId;
    if (customerId) filter.customerId = customerId;

    const reviews = await this.deps.reviewRepo.findAll(filter, { limit, skip });
    const total = await this.deps.reviewRepo.count(filter);

    return { reviews, total };
  }
}
