"use server";

import { revalidatePath } from "next/cache";
import { AppError, requireAuth } from "@/lib/auth-helpers";
import {
  createProductReview,
  deleteProductReview,
  updateProductReview,
} from "@/lib/services/review.service";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review";
import type { ReviewDTO } from "@/types";
import type { ActionResult } from "./auth.actions";

export async function addReviewAction(
  productId: string,
  productSlug: string,
  input: ReviewInput
): Promise<ActionResult<ReviewDTO>> {
  try {
    const user = await requireAuth();
    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid review input",
      };
    }

    const review = await createProductReview(
      user.id,
      user.name,
      productId,
      parsed.data.rating,
      parsed.data.comment
    );

    revalidatePath(`/products/${productSlug}`);
    revalidatePath("/products");
    revalidatePath("/");

    return { success: true, data: review };
  } catch (error) {
    const message =
      error instanceof AppError ? error.message : "Failed to submit review";
    return { success: false, error: message };
  }
}

export async function editReviewAction(
  reviewId: string,
  productSlug: string,
  input: ReviewInput
): Promise<ActionResult<ReviewDTO>> {
  try {
    const user = await requireAuth();
    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid review input",
      };
    }

    const updated = await updateProductReview(
      user.id,
      reviewId,
      parsed.data.rating,
      parsed.data.comment
    );

    revalidatePath(`/products/${productSlug}`);
    revalidatePath("/products");
    revalidatePath("/");

    return { success: true, data: updated };
  } catch (error) {
    const message =
      error instanceof AppError ? error.message : "Failed to update review";
    return { success: false, error: message };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productSlug: string
): Promise<ActionResult<{ deleted: boolean }>> {
  try {
    const user = await requireAuth();
    await deleteProductReview(user.id, reviewId);

    revalidatePath(`/products/${productSlug}`);
    revalidatePath("/products");
    revalidatePath("/");

    return { success: true, data: { deleted: true } };
  } catch (error) {
    const message =
      error instanceof AppError ? error.message : "Failed to delete review";
    return { success: false, error: message };
  }
}
