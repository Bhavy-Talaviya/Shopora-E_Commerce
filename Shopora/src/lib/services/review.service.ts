import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { AppError, ForbiddenError } from "@/lib/auth-helpers";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Review, { type IReview } from "@/models/Review";
import type { ReviewDTO } from "@/types";

export function serializeReview(doc: IReview | Record<string, unknown>): ReviewDTO {
  const obj = doc as Record<string, unknown>;
  return {
    _id: String(obj._id),
    productId: String(obj.productId),
    userId: String(obj.userId),
    userName: String(obj.userName),
    rating: Number(obj.rating),
    comment: String(obj.comment),
    isVerifiedPurchase: Boolean(obj.isVerifiedPurchase),
    createdAt:
      obj.createdAt instanceof Date
        ? obj.createdAt.toISOString()
        : String(obj.createdAt),
    updatedAt:
      obj.updatedAt instanceof Date
        ? obj.updatedAt.toISOString()
        : String(obj.updatedAt),
  };
}

export async function hasDeliveredPurchase(
  userId: string,
  productId: string
): Promise<boolean> {
  if (
    !mongoose.isValidObjectId(userId) ||
    !mongoose.isValidObjectId(productId)
  ) {
    return false;
  }

  await connectDB();
  const exists = await Order.exists({
    userId: new mongoose.Types.ObjectId(userId),
    "items.productId": new mongoose.Types.ObjectId(productId),
    $or: [{ status: "DELIVERED" }, { deliveredAt: { $ne: null } }],
  });

  return Boolean(exists);
}

export async function recalculateProductRating(productId: string): Promise<{
  averageRating: number;
  numReviews: number;
}> {
  await connectDB();
  const pid = new mongoose.Types.ObjectId(productId);

  const stats = await Review.aggregate([
    { $match: { productId: pid } },
    {
      $group: {
        _id: "$productId",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const averageRating = stats[0]
    ? Math.round(Number(stats[0].avgRating) * 10) / 10
    : 0;
  const numReviews = stats[0] ? Number(stats[0].count) : 0;

  await Product.findByIdAndUpdate(pid, {
    $set: { averageRating, numReviews },
  });

  return { averageRating, numReviews };
}

export async function getProductReviews(
  productId: string,
  currentUserId?: string | null
): Promise<{
  reviews: ReviewDTO[];
  canReview: boolean;
  userReview: ReviewDTO | null;
}> {
  if (!mongoose.isValidObjectId(productId)) {
    return { reviews: [], canReview: false, userReview: null };
  }

  await connectDB();

  const docs = await Review.find({ productId })
    .sort({ createdAt: -1 })
    .lean();

  const reviews = docs.map((d) =>
    serializeReview(d as unknown as Record<string, unknown>)
  );

  let canReview = false;
  let userReview: ReviewDTO | null = null;

  if (currentUserId && mongoose.isValidObjectId(currentUserId)) {
    userReview = reviews.find((r) => r.userId === currentUserId) ?? null;
    if (!userReview) {
      canReview = await hasDeliveredPurchase(currentUserId, productId);
    }
  }

  return { reviews, canReview, userReview };
}

export async function createProductReview(
  userId: string,
  userName: string,
  productId: string,
  rating: number,
  comment: string
): Promise<ReviewDTO> {
  if (!mongoose.isValidObjectId(productId)) {
    throw new AppError("Invalid product ID", 400);
  }
  await connectDB();

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError("Product not found", 404);
  }

  const verified = await hasDeliveredPurchase(userId, productId);
  if (!verified) {
    throw new ForbiddenError(
      "Only customers with a delivered order for this product can write a review"
    );
  }

  const existing = await Review.findOne({ productId, userId });
  if (existing) {
    throw new AppError("You have already reviewed this product", 409);
  }

  const created = await Review.create({
    productId: new mongoose.Types.ObjectId(productId),
    userId: new mongoose.Types.ObjectId(userId),
    userName,
    rating,
    comment,
    isVerifiedPurchase: true,
  });

  await recalculateProductRating(productId);
  return serializeReview(created);
}

export async function updateProductReview(
  userId: string,
  reviewId: string,
  rating: number,
  comment: string
): Promise<ReviewDTO> {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new AppError("Review not found", 404);
  }
  await connectDB();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new AppError("Review not found", 404);
  }

  if (review.userId.toString() !== userId) {
    throw new ForbiddenError("You can only edit your own review");
  }

  review.rating = rating;
  review.comment = comment;
  await review.save();

  await recalculateProductRating(review.productId.toString());
  return serializeReview(review);
}

export async function deleteProductReview(
  userId: string,
  reviewId: string
): Promise<{ productId: string }> {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new AppError("Review not found", 404);
  }
  await connectDB();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new AppError("Review not found", 404);
  }

  if (review.userId.toString() !== userId) {
    throw new ForbiddenError("You can only delete your own review");
  }

  const productId = review.productId.toString();
  await Review.findByIdAndDelete(reviewId);
  await recalculateProductRating(productId);

  return { productId };
}
