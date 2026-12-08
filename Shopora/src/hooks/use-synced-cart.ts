"use client";

import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { toggleWishlistAction } from "@/actions/wishlist.actions";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { toast } from "@/lib/stores/toast-store";
import type { CartItemClient } from "@/types";

export function useSyncedCart() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const items = useCartStore((s) => s.items);
  const isHydrated = useCartStore((s) => s.isHydrated);
  const isSyncing = useCartStore((s) => s.isSyncing);

  const syncToServer = useCallback(
    async (nextItems: CartItemClient[]) => {
      if (!isAuthenticated) return;
      const { setSyncing, setCartItems } = useCartStore.getState();
      setSyncing(true);
      try {
        const res = await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "replace",
            items: nextItems.map((i) => ({
              productId: i.productId,
              variant: i.variant,
              quantity: i.quantity,
            })),
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { items?: CartItemClient[] };
          if (Array.isArray(data.items)) {
            setCartItems(data.items);
          }
        }
      } catch {
        // Keep local optimistic update if network hiccups
      } finally {
        setSyncing(false);
      }
    },
    [isAuthenticated]
  );

  const addToCart = useCallback(
    async (item: Omit<CartItemClient, "quantity"> & { quantity?: number }) => {
      if (item.stock <= 0) {
        toast("Out of stock", "error", "This item is currently unavailable.");
        return;
      }

      const store = useCartStore.getState();
      const existing = store.items.find(
        (i) =>
          i.productId === item.productId &&
          (i.variant ?? "") === (item.variant ?? "")
      );
      if (existing && existing.quantity >= item.stock) {
        toast(
          "Stock limit reached",
          "info",
          `Maximum ${item.stock} units available.`
        );
        return;
      }

      store.addItem(item);
      toast("Added to cart", "success", item.name);
      await syncToServer(useCartStore.getState().items);
    },
    [syncToServer]
  );

  const removeFromCart = useCallback(
    async (productId: string, variant?: string) => {
      useCartStore.getState().removeItem(productId, variant);
      toast("Removed from cart", "info");
      await syncToServer(useCartStore.getState().items);
    },
    [syncToServer]
  );

  const increaseQty = useCallback(
    async (productId: string, variant?: string) => {
      const target = useCartStore
        .getState()
        .items.find(
          (i) =>
            i.productId === productId && (i.variant ?? "") === (variant ?? "")
        );
      if (target && target.quantity >= target.stock) {
        toast(
          "Maximum stock reached",
          "info",
          `Only ${target.stock} units in stock.`
        );
        return;
      }
      useCartStore.getState().increaseQty(productId, variant);
      await syncToServer(useCartStore.getState().items);
    },
    [syncToServer]
  );

  const decreaseQty = useCallback(
    async (productId: string, variant?: string) => {
      useCartStore.getState().decreaseQty(productId, variant);
      await syncToServer(useCartStore.getState().items);
    },
    [syncToServer]
  );

  const clearCartAndSync = useCallback(async () => {
    useCartStore.getState().clearCart();
    await syncToServer([]);
  }, [syncToServer]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return {
    items,
    totalCount,
    subtotal,
    isHydrated,
    isSyncing,
    addToCart,
    removeFromCart,
    increaseQty,
    decreaseQty,
    clearCartAndSync,
  };
}

export function useWishlistActions() {
  const { status } = useSession();
  const productIds = useWishlistStore((s) => s.productIds);

  const isWishlisted = useCallback(
    (productId: string) => productIds.includes(productId),
    [productIds]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (status !== "authenticated") {
        toast(
          "Sign in to save items",
          "info",
          "Log in to keep your wishlist across devices."
        );
        return;
      }

      useWishlistStore.getState().toggleLocal(productId);
      const result = await toggleWishlistAction(productId);
      if (result.success && result.data) {
        useWishlistStore.getState().setWishlist(result.data.productIds);
        toast(
          result.data.added ? "Saved to wishlist" : "Removed from wishlist",
          "success"
        );
      } else {
        // Revert optimistic update
        useWishlistStore.getState().toggleLocal(productId);
        toast(result.error ?? "Could not update wishlist", "error");
      }
    },
    [status]
  );

  return { productIds, isWishlisted, toggleWishlist };
}
