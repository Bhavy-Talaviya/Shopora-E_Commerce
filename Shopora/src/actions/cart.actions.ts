"use server";

import { AppError, requireAuth } from "@/lib/auth-helpers";
import {
  getServerCart,
  syncCartWithDatabase,
  type RawCartSyncItem,
} from "@/lib/services/cart.service";
import type { CartItemClient } from "@/types";
import type { ActionResult } from "./auth.actions";

export async function getCartAction(): Promise<ActionResult<CartItemClient[]>> {
  try {
    const user = await requireAuth();
    const items = await getServerCart(user.id);
    return { success: true, data: items };
  } catch (error) {
    const message =
      error instanceof AppError ? error.message : "Failed to load cart";
    return { success: false, error: message };
  }
}

export async function syncCartAction(
  items: RawCartSyncItem[],
  mode: "merge" | "replace" = "replace"
): Promise<ActionResult<CartItemClient[]>> {
  try {
    const user = await requireAuth();
    const synced = await syncCartWithDatabase(user.id, items, mode);
    return { success: true, data: synced };
  } catch (error) {
    const message =
      error instanceof AppError ? error.message : "Failed to sync cart";
    return { success: false, error: message };
  }
}
