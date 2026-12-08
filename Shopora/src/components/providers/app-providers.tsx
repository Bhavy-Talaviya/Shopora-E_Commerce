"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { getWishlistIdsAction } from "@/actions/wishlist.actions";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import type { CartItemClient } from "@/types";

const SYNCED_USER_KEY = "shopora-synced-user";

function StoreSessionSyncer() {
  const { data: session, status } = useSession();
  const isHydrated = useCartStore((s) => s.isHydrated);
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!isHydrated) return;

    if (status === "unauthenticated") {
      const prevSynced = sessionStorage.getItem(SYNCED_USER_KEY);
      if (prevSynced) {
        sessionStorage.removeItem(SYNCED_USER_KEY);
        useCartStore.getState().clearCart();
        useWishlistStore.getState().clearWishlist();
      }
      return;
    }

    if (status !== "authenticated" || !session?.user?.id) return;
    if (inFlightRef.current) return;

    const userId = session.user.id;
    const prevSyncedUser = sessionStorage.getItem(SYNCED_USER_KEY);
    const shouldMergeGuestCart = prevSyncedUser !== userId;

    inFlightRef.current = true;
    const { setSyncing, setCartItems } = useCartStore.getState();

    (async () => {
      setSyncing(true);
      try {
        if (shouldMergeGuestCart) {
          const guestItems = useCartStore.getState().items;
          const res = await fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: "merge",
              items: guestItems.map((i) => ({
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
          sessionStorage.setItem(SYNCED_USER_KEY, userId);
        } else {
          const res = await fetch("/api/cart");
          if (res.ok) {
            const data = (await res.json()) as { items?: CartItemClient[] };
            if (Array.isArray(data.items)) {
              setCartItems(data.items);
            }
          }
        }

        const wishlistRes = await getWishlistIdsAction();
        if (wishlistRes.success && wishlistRes.data) {
          useWishlistStore.getState().setWishlist(wishlistRes.data);
        }
      } catch {
        // Ignore transient sync errors
      } finally {
        setSyncing(false);
        inFlightRef.current = false;
      }
    })();
  }, [status, session?.user?.id, isHydrated]);

  return null;
}

export function clearSessionSyncFlag() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(SYNCED_USER_KEY);
  }
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <StoreSessionSyncer />
      {children}
      <ToastContainer />
    </SessionProvider>
  );
}
