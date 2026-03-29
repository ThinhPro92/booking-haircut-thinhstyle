import { IReviewRepository } from "../../application/ports/repositories/IReviewRepository";
import { ReviewProps } from "../../domain/entities/types";
import { ReviewModel } from "../database/models/Review.model";

interface PopulatedCustomer {
  _id: any;
  name: string;
  avatar?: string;
}

export class ReviewRepository implements IReviewRepository {
  async create(review: ReviewProps): Promise<ReviewProps> {
    const doc = new ReviewModel({
      booking_id: review.bookingId,
      customer_id: review.customerId,
      rating: review.rating,
      comment: review.comment,
      is_public: review.isPublic,
    });
    await doc.save();
    return this.mapToEntity(doc.toObject());
  }

  async findByBookingId(bookingId: string): Promise<ReviewProps | null> {
    const doc = await ReviewModel.findOne({ booking_id: bookingId })
      .lean()
      .exec();
    return doc ? this.mapToEntity(doc) : null;
  }

  async findPublicReviews(): Promise<any[]> {
    const docs = await ReviewModel.find({
      is_public: true,
      status: "approved",
      rating: { $in: ["normal", "good"] },
    })
      .populate("customer_id", "name avatar")
      .sort({ created_at: -1 })
      .limit(10)
      .lean()
      .exec();

    return docs.map((doc) => {
      const customer = doc.customer_id as unknown as PopulatedCustomer;
      return {
        ...this.mapToEntity(doc),
        customerName: customer?.name || "Khách ẩn danh",
        customerAvatar: customer?.avatar || null,
      };
    });
  }

  async findByCustomerId(customerId: string): Promise<ReviewProps[]> {
    const docs = await ReviewModel.find({ customer_id: customerId })
      .sort({ created_at: -1 })
      .lean()
      .exec();
    return docs.map(this.mapToEntity);
  }

  private mapToEntity(doc: any): ReviewProps {
    return {
      id: doc._id.toString(),
      bookingId: doc.booking_id.toString(),
      customerId: doc.customer_id?._id
        ? doc.customer_id._id.toString()
        : doc.customer_id.toString(),
      rating: doc.rating,
      comment: doc.comment || "",
      reply: doc.reply || "",
      status: doc.status || "pending",
      isPublic: doc.is_public,
      createdAt: doc.created_at,
    };
  }

  async findAll(
    filter: any = {},
    options: { limit?: number; skip?: number } = {},
  ): Promise<any[]> {
    const { limit = 20, skip = 0 } = options;

    const mongoQuery: any = {};
    if (filter.rating) {
      mongoQuery.rating = Array.isArray(filter.rating)
        ? { $in: filter.rating }
        : filter.rating;
    }
    if (filter.isPublic !== undefined) mongoQuery.is_public = filter.isPublic;
    if (filter.bookingId) mongoQuery.booking_id = filter.bookingId;
    if (filter.customerId) mongoQuery.customer_id = filter.customerId;
    const docs = await ReviewModel.find(mongoQuery)
      .populate("customer_id", "name avatar")
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();

    return docs.map((doc) => {
      const customer = doc.customer_id as unknown as PopulatedCustomer;
      return {
        ...this.mapToEntity(doc),
        customerName: customer?.name || "Khách ẩn danh",
        customerAvatar: customer?.avatar || null,
      };
    });
  }

  async count(query: any = {}): Promise<number> {
    const mongoQuery: any = {};
    if (query.rating)
      mongoQuery.rating = Array.isArray(query.rating)
        ? { $in: query.rating }
        : query.rating;
    if (query.isPublic !== undefined) mongoQuery.is_public = query.isPublic;

    return ReviewModel.countDocuments(mongoQuery).exec();
  }
  async findById(id: string): Promise<ReviewProps | null> {
    const doc = await ReviewModel.findById(id).lean().exec();
    return doc ? this.mapToEntity(doc) : null;
  }

  async update(review: ReviewProps): Promise<ReviewProps> {
    if (!review.id) throw new Error("Missing Review ID");

    const updatedDoc = await ReviewModel.findByIdAndUpdate(
      review.id,
      {
        is_public: review.isPublic,
        rating: review.rating,
        comment: review.comment,
        status: review.status,
        reply: review.reply,
      },
      { new: true },
    )
      .lean()
      .exec();

    if (!updatedDoc) throw new Error("Review không tồn tại");
    return this.mapToEntity(updatedDoc);
  }
}
