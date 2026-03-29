import { Request, Response, NextFunction } from "express";
import { SubmitReviewUseCase } from "../../../domain/use-cases/customer/SubmitReview";
import { ReviewRepository } from "../../../infrastructure/repositories/ReviewRepository";
import { BookingRepository } from "../../../infrastructure/repositories/BookingRepository";
import { toReviewResponse } from "../../../domain/entities/Review";
import { ApiError } from "../../../shared/utils/ApiError";
import { BookingLogRepository } from "../../../infrastructure/repositories/BookingLogRepository";
import { io } from "../../../server";
import { GetAllReviewsUseCase } from "../../../domain/use-cases/admin/GetAllReviews";

const reviewRepo = new ReviewRepository();
const bookingRepo = new BookingRepository();
const bookingLogRepo = new BookingLogRepository();
const submitReviewUseCase = new SubmitReviewUseCase({
  reviewRepo,
  bookingRepo,
  bookingLogRepo,
});
const getAllReviewsUseCase = new GetAllReviewsUseCase({ reviewRepo });

export const reviewController = {
  submitReview: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const customerId = req.user?.id;
      if (!customerId) throw new ApiError(401, "Chưa xác thực");

      const bookingId = String(req.params.bookingId || "");
      const ratingInput = String(req.body.rating || "");
      const commentInput = String(req.body.comment || "");

      const review = await submitReviewUseCase.execute(
        customerId,
        bookingId,
        ratingInput as any,
        commentInput,
      );

      if (ratingInput === "good") {
        const reviewInDb = await reviewRepo.findById(String(review.id));
        if (reviewInDb) {
          reviewInDb.status = "approved";
          reviewInDb.isPublic = true;
          await reviewRepo.update(reviewInDb);
        }
      }

      io.emit("admin:notification", {
        type: "NEW_REVIEW",
        message: `Có đánh giá ${ratingInput.toUpperCase()} mới cho đơn hàng ...${String(review.bookingId).slice(-6)}`,
        data: {
          reviewId: review.id,
          bookingId: review.bookingId,
          rating: review.rating,
          comment: review.comment,
          customerId: review.customerId,
        },
        createdAt: review.createdAt,
      });

      res.status(201).json({
        success: true,
        message: "Đánh giá đã được gửi thành công",
        data: toReviewResponse(review),
      });
    } catch (err) {
      next(err);
    }
  },

  getPublicReviews: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const reviews = await reviewRepo.findPublicReviews();
      res.json({
        success: true,
        data: reviews.map(toReviewResponse),
      });
    } catch (err) {
      next(err);
    }
  },

  getMyReviews: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const customerId = req.user?.id;
      if (!customerId) throw new ApiError(401, "Chưa xác thực");

      const reviews = await reviewRepo.findByCustomerId(customerId);
      res.json({
        success: true,
        data: reviews.map(toReviewResponse),
      });
    } catch (err) {
      next(err);
    }
  },

  getAllReviews: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rating = req.query.rating;
      const isPublic = req.query.isPublic;
      const limit = String(req.query.limit || "20");
      const skip = String(req.query.skip || "0");

      const ratings = rating
        ? Array.isArray(rating)
          ? rating
          : [rating]
        : undefined;

      const publicOnly =
        isPublic === "true" ? true : isPublic === "false" ? false : undefined;

      const result = await getAllReviewsUseCase.execute({
        rating: ratings as any,
        isPublic: publicOnly,
        limit: parseInt(limit, 10),
        skip: parseInt(skip, 10),
      });

      res.json({
        success: true,
        data: result.reviews.map(toReviewResponse),
        total: result.total,
        limit: result.reviews.length,
        skip: parseInt(skip, 10),
      });
    } catch (err) {
      next(err);
    }
  },

  togglePublic: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const reviewId = String(req.params.reviewId);
      const review = await reviewRepo.findById(reviewId);
      if (!review) throw new ApiError(404, "Không tìm thấy review");

      review.isPublic = !review.isPublic;
      await reviewRepo.update(review);
      res.json({ success: true, isPublic: review.isPublic });
    } catch (err) {
      next(err);
    }
  },

  updateStatus: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const status = String(req.body.status || "");

      const review = await reviewRepo.findById(id);
      if (!review) throw new ApiError(404, "Không tìm thấy review");

      review.status = status as any;
      await reviewRepo.update(review);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  },

  replyReview: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const reply = String(req.body.reply || "");

      const review = await reviewRepo.findById(id);
      if (!review) throw new ApiError(404, "Không tìm thấy review");

      review.reply = reply;
      review.status = "approved";

      await reviewRepo.update(review);
      res.json({ success: true, message: "Đã gửi phản hồi" });
    } catch (err) {
      next(err);
    }
  },
};
