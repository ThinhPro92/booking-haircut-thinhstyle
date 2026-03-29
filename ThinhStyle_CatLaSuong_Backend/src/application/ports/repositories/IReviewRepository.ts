import { ReviewProps } from "../../../domain/entities/types";

export interface IReviewRepository {
  create(review: ReviewProps): Promise<ReviewProps>;
  findByBookingId(bookingId: string): Promise<ReviewProps | null>;
  findPublicReviews(): Promise<any[]>; // cho trang chủ
  findByCustomerId(customerId: string): Promise<ReviewProps[]>;
  findAll(
    query: any,
    options?: { limit?: number; skip?: number },
  ): Promise<any[]>;
  count(query: any): Promise<number>;
}
