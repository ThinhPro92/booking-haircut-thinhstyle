import { IReviewRepository } from "../../../application/ports/repositories/IReviewRepository";
import { IBookingRepository } from "../../../application/ports/repositories/IBookingRepository";
import { ReviewProps, ReviewRating } from "../../entities/types";
import { ApiError } from "../../../shared/utils/ApiError";
import { createReview } from "../../entities/Review";
import { IBookingLogRepository } from "../../../application/ports/repositories/IBookingLogRepository";
import { createBookingLog } from "../../entities/BookingLog";

interface SubmitReviewDependencies {
  reviewRepo: IReviewRepository;
  bookingRepo: IBookingRepository;
  bookingLogRepo: IBookingLogRepository;
}

export class SubmitReviewUseCase {
  constructor(private deps: SubmitReviewDependencies) {}

  async execute(
    customerId: string,
    bookingId: string,
    rating: ReviewRating,
    comment?: string,
  ): Promise<ReviewProps> {
    const booking = await this.deps.bookingRepo.findById(bookingId);
    if (!booking) throw new ApiError(404, "Lịch hẹn không tồn tại");

    if (booking.status !== "completed") {
      throw new ApiError(400, "Chỉ có thể đánh giá lịch hẹn đã hoàn thành");
    }

    if (booking.customerId !== customerId) {
      throw new ApiError(403, "Bạn không phải là khách hàng của lịch hẹn này");
    }

    const existing = await this.deps.reviewRepo.findByBookingId(bookingId);
    if (existing)
      throw new ApiError(409, "Lịch hẹn này đã được đánh giá trước đó");

    const reviewData = createReview({
      bookingId,
      customerId,
      rating,
      comment,
      status: "pending",
      isPublic: rating === "good" || rating === "normal",
    });

    const result = await this.deps.reviewRepo.create(reviewData);

    try {
      await this.deps.bookingLogRepo.create(
        createBookingLog({
          bookingId: bookingId,
          action: "review_submitted",
          note: `Khách hàng đã gửi đánh giá: ${rating.toUpperCase()}`,
          createdBy: customerId,
        }),
      );
    } catch (logError) {
      console.error("Lỗi ghi log review:", logError);
    }

    return result;
  }
}
