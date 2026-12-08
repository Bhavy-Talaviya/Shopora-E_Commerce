"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  setWishlist: (ids: string[]) => void;
  toggleLocal: (productId: string) => void;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      productIds: [],
      setWishlist: (ids) => set({ productIds: Array.from(new Set(ids)) }),
      toggleLocal: (productId) =>
        set((state) => {
          const exists = state.productIds.includes(productId);
          return {
            productIds: exists
              ? state.productIds.filter((id) => id !== productId)
              : [...state.productIds, productId],
          };
        }),
      clearWishlist: () => set({ productIds: [] }),
    }),
    {
      name: "shopora-wishlist",
      partialize: (state) => ({ productIds: state.productIds }),
    }
  )
);
