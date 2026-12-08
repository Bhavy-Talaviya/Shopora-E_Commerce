"use server";

import { revalidatePath } from "next/cache";
import { AppError, requireAdmin } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteOrDeactivateProduct,
  updateProduct,
} from "@/lib/services/product.service";
import {
  productSchema,
  type ProductFormInput,
} from "@/lib/validations/product";
import type { ProductDTO } from "@/types";
import type { ActionResult } from "./auth.actions";

function revalidateProductPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
}

export async function createProductAction(
  input: ProductFormInput
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid product data",
      };
    }

    const created = await createProduct(parsed.data);
    revalidateProductPaths(created.slug);

    return { success: true, data: created };
  } catch (error) {
    const message =
      error instanceof AppError
        ? error.message
        : "Failed to create product";
    return { success: false, error: message };
  }
}

export async function updateProductAction(
  productId: string,
  input: ProductFormInput
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid product data",
      };
    }

    const updated = await updateProduct(productId, parsed.data);
    if (!updated) {
      return { success: false, error: "Product not found" };
    }

    revalidateProductPaths(updated.slug);
    return { success: true, data: updated };
  } catch (error) {
    const message =
      error instanceof AppError
        ? error.message
        : "Failed to update product";
    return { success: false, error: message };
  }
}

export async function deleteProductAction(
  productId: string,
  forceDeactivate = false
): Promise<ActionResult<{ action: "deleted" | "deactivated" }>> {
  try {
    await requireAdmin();
    const res = await deleteOrDeactivateProduct(productId, forceDeactivate);
    if (!res.product) {
      return { success: false, error: "Product not found" };
    }

    revalidateProductPaths(res.product.slug);
    return { success: true, data: { action: res.action } };
  } catch (error) {
    const message =
      error instanceof AppError
        ? error.message
        : "Failed to remove product";
    return { success: false, error: message };
  }
}

export async function toggleProductActiveAction(
  productId: string,
  isActive: boolean
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdmin();
    const updated = await updateProduct(productId, { isActive });
    if (!updated) {
      return { success: false, error: "Product not found" };
    }
    revalidateProductPaths(updated.slug);
    return { success: true, data: updated };
  } catch (error) {
    const message =
      error instanceof AppError
        ? error.message
        : "Failed to update product visibility";
    return { success: false, error: message };
  }
}
