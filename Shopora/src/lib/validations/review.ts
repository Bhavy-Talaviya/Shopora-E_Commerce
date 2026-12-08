import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int("Rating must be a whole number")
    .min(1, "Please select a rating from 1 to 5")
    .max(5, "Rating cannot exceed 5"),
  comment: z
    .string()
    .trim()
    .min(10, "Review must be at least 10 characters")
    .max(1000, "Review cannot exceed 1000 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
