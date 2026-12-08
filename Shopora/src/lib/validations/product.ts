import { z } from "zod";

const imageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val.startsWith("/") || val.startsWith("http://") || val.startsWith("https://"),
    "Must be a valid image URL or path starting with /"
  );

export const productVariantSchema = z.object({
  name: z.string().trim().min(1, "Variant name is required"),
  value: z.string().trim().min(1, "Variant value is required"),
  price: z.coerce.number().min(0, "Variant price cannot be negative").optional(),
  stock: z.coerce.number().int().min(0, "Variant stock cannot be negative"),
  sku: z.string().trim().optional(),
});

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Product name must be at least 3 characters")
    .max(140, "Product name cannot exceed 140 characters"),
  slug: z.string().trim().optional(),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(4000, "Description cannot exceed 4000 characters"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  compareAtPrice: z.coerce
    .number()
    .min(0, "Compare-at price cannot be negative")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  category: z.string().trim().min(2, "Category is required"),
  subcategory: z.string().trim().optional(),
  brand: z.string().trim().min(2, "Brand is required"),
  images: z
    .array(imageUrlSchema)
    .min(1, "At least one product image is required"),
  variants: z.array(productVariantSchema).default([]),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const productPatchSchema = productSchema.partial();

export type ProductFormInput = z.input<typeof productSchema>;
export type ProductValidatedInput = z.output<typeof productSchema>;
