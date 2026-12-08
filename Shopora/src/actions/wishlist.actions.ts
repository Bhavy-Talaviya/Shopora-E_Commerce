"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { AppError, requireAuth } from "@/lib/auth-helpers";
import { connectDB } from "@/lib/mongodb";
import { serializeProduct } from "@/lib/services/product.service";
import Product from "@/models/Product";
import User from "@/models/User";
import type { ProductDTO } from "@/types";
import type { ActionResult } from "./auth.actions";

export async function getWishlistIdsAction(): Promise<ActionResult<string[]>> {
  try {
    const sessionUser = await requireAuth();
    await connectDB();

    const user = await User.findById(sessionUser.id).select("wishlist").lean();
    const ids = (user?.wishlist ?? []).map((id) => id.toString());
    return { success: true, data: ids };
  } catch (error) {
    const message =
      error instanceof AppError ? error.message : "Failed to load wishlist";
    return { success: false, error: message };
  }
}

export async function getWishlistProductsAction(): Promise<
  ActionResult<ProductDTO[]>
> {
  try {
    const sessionUser = await requireAuth();
    await connectDB();

    const user = await User.findById(sessionUser.id).select("wishlist").lean();
    const ids = user?.wishlist ?? [];
    if (!ids.length) {
      return { success: true, data: [] };
    }

    const products = await Product.find({
      _id: { $in: ids },
      isActive: true,
    }).lean();

    return {
      success: true,
      data: products.map((p) =>
        serializeProduct(p as unknown as Record<string, unknown>)
      ),
    };
  } catch (error) {
    const message =
      error instanceof AppError ? error.message : "Failed to load wishlist";
    return { success: false, error: message };
  }
}

export async function toggleWishlistAction(
  productId: string
): Promise<ActionResult<{ productIds: string[]; added: boolean }>> {
  try {
    const sessionUser = await requireAuth();
    if (!mongoose.isValidObjectId(productId)) {
      return { success: false, error: "Invalid product ID" };
    }

    await connectDB();
    const user = await User.findById(sessionUser.id);
    if (!user) {
      return { success: false, error: "User not found" };
    }

    const exists = user.wishlist.some((id) => id.toString() === productId);
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    } else {
      user.wishlist.push(new mongoose.Types.ObjectId(productId));
    }

    await user.save();
    revalidatePath("/wishlist");

    return {
      success: true,
      data: {
        productIds: user.wishlist.map((id) => id.toString()),
        added: !exists,
      },
    };
  } catch (error) {
    const message =
      error instanceof AppError ? error.message : "Failed to update wishlist";
    return { success: false, error: message };
  }
}
