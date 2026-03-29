import { ReviewProps, ReviewRating } from "./types";
import dayjs from "../../shared/configs/dayjs";
export function createReview(
  props: Omit<ReviewProps, "id" | "createdAt">,
): ReviewProps {
  return {
    ...props,
    createdAt: new Date(),
    // Chỉ tính toán nếu props.isPublic là undefined
    isPublic:
      props.isPublic ?? (props.rating === "good" || props.rating === "normal"),
  };
}

export function toReviewResponse(
  review: ReviewProps & { customerName?: string; customerAvatar?: string },
) {
  return {
    id: review.id,
    bookingId: review.bookingId,
    customerId: review.customerId,
    customerName: review.customerName,
    customerAvatar: review.customerAvatar,
    rating: review.rating,
    comment: review.comment,
    reply: review.reply || "",
    status: review.status || "pending",
    isPublic: review.isPublic,
    createdAt: dayjs(review.createdAt).format("YYYY-MM-DD HH:mm:ss"),
  };
}
