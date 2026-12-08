"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BadgeCheck,
  Edit3,
  MessageSquare,
  Trash2,
} from "lucide-react";
import {
  addReviewAction,
  deleteReviewAction,
  editReviewAction,
} from "@/actions/review.actions";
import { Button } from "@/components/ui/Button";
import { RatingStars } from "@/components/ui/RatingStars";
import { toast } from "@/lib/stores/toast-store";
import { formatDate } from "@/lib/utils";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review";
import type { ReviewDTO } from "@/types";

interface ProductReviewsSectionProps {
  productId: string;
  productSlug: string;
  initialReviews: ReviewDTO[];
}

export function ProductReviewsSection({
  productId,
  productSlug,
  initialReviews,
}: ProductReviewsSectionProps) {
  const { data: session, status } = useSession();
  const [reviews, setReviews] = useState<ReviewDTO[]>(initialReviews);
  const [canReview, setCanReview] = useState(false);
  const [userReview, setUserReview] = useState<ReviewDTO | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadDynamicReviewState = useCallback(async () => {
    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        reviews: ReviewDTO[];
        canReview: boolean;
        userReview: ReviewDTO | null;
      };
      setReviews(data.reviews);
      setCanReview(data.canReview);
      setUserReview(data.userReview);
    } catch {
      // Keep initial SSR reviews
    }
  }, [productId]);

  useEffect(() => {
    loadDynamicReviewState();
  }, [loadDynamicReviewState, status, session?.user?.id]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      comment: "",
    },
  });

  const currentRating = watch("rating");

  useEffect(() => {
    if (isEditing && userReview) {
      reset({
        rating: userReview.rating,
        comment: userReview.comment,
      });
    }
  }, [isEditing, userReview, reset]);

  const onSubmit = async (data: ReviewInput) => {
    if (isEditing && userReview) {
      const res = await editReviewAction(userReview._id, productSlug, data);
      if (res.success && res.data) {
        toast("Review updated", "success");
        setIsEditing(false);
        await loadDynamicReviewState();
      } else {
        toast(res.error ?? "Could not update review", "error");
      }
      return;
    }

    const res = await addReviewAction(productId, productSlug, data);
    if (res.success && res.data) {
      toast("Review published", "success", "Thank you for your feedback!");
      reset({ rating: 5, comment: "" });
      await loadDynamicReviewState();
    } else {
      toast(res.error ?? "Could not submit review", "error");
    }
  };

  const handleDelete = async () => {
    if (!userReview) return;
    setDeleting(true);
    try {
      const res = await deleteReviewAction(userReview._id, productSlug);
      if (res.success) {
        toast("Review deleted", "info");
        setIsEditing(false);
        reset({ rating: 5, comment: "" });
        await loadDynamicReviewState();
      } else {
        toast(res.error ?? "Could not delete review", "error");
      }
    } finally {
      setDeleting(false);
    }
  };

  const showForm = (canReview && !userReview) || (isEditing && Boolean(userReview));

  return (
    <section className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Customer Reviews ({reviews.length})
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Only verified buyers with a delivered order can review this product.
          </p>
        </div>

        {status === "unauthenticated" && (
          <Link
            href={`/login?callbackUrl=/products/${productSlug}`}
            className="inline-flex h-9 items-center rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sign in to review
          </Link>
        )}
      </div>

      {/* Add / Edit Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5"
        >
          <h3 className="text-sm font-bold text-slate-900">
            {isEditing ? "Edit Your Review" : "Write a Verified Review"}
          </h3>

          <div className="mt-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Rating
            </label>
            <div className="mt-1.5 flex items-center gap-3">
              <RatingStars
                rating={currentRating}
                size="lg"
                interactive
                onSelect={(val) =>
                  setValue("rating", val, { shouldValidate: true })
                }
              />
              <span className="text-sm font-semibold text-slate-700">
                {currentRating} / 5
              </span>
            </div>
            {errors.rating && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.rating.message}
              </p>
            )}
          </div>

          <div className="mt-4">
            <label
              htmlFor="review-comment"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Comment
            </label>
            <textarea
              id="review-comment"
              rows={3}
              {...register("comment")}
              placeholder="Share what you liked about quality, fit, or delivery..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.comment && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.comment.message}
              </p>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2.5">
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              {isEditing ? "Save Changes" : "Publish Review"}
            </Button>
            {isEditing && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}

      {/* Existing User Review Notice */}
      {userReview && !isEditing && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-sm">
          <p className="font-medium text-emerald-900">
            You have reviewed this product.
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={deleting}
              onClick={handleDelete}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>
        </div>
      )}

      {/* Review List */}
      <div className="mt-6 space-y-4">
        {reviews.length === 0 ? (
          <div className="flex flex-col items-center py-8 text-center text-slate-500">
            <MessageSquare className="h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-medium">No reviews yet</p>
            <p className="text-xs text-slate-400">
              Be the first verified buyer to review this product.
            </p>
          </div>
        ) : (
          reviews.map((review) => (
            <div
              key={review._id}
              className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                    {review.userName.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-slate-900">
                        {review.userName}
                      </p>
                      {review.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <BadgeCheck className="h-3 w-3" />
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                </div>

                <RatingStars rating={review.rating} size="sm" />
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {review.comment}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
