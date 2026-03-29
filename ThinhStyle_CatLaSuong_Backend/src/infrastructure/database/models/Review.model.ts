import { Schema, model, Document, Types } from "mongoose";

export interface IReviewDocument extends Document {
  booking_id: Types.ObjectId;
  customer_id: Types.ObjectId;
  rating: "bad" | "normal" | "good";
  comment: string | null;
  status: "pending" | "approved" | "hidden";
  reply: string | null;
  is_public: boolean;
  created_at: Date;
}

const reviewSchema = new Schema<IReviewDocument>(
  {
    booking_id: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      unique: true,
    },
    customer_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: String,
      enum: ["bad", "normal", "good"],
      required: true,
    },
    comment: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "hidden"],
      default: "pending",
    },
    reply: {
      type: String,
      default: null,
    },
    is_public: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  },
);
reviewSchema.index({ customer_id: 1, created_at: -1 });

export const ReviewModel = model<IReviewDocument>("Review", reviewSchema);
