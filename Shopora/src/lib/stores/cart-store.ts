"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemClient } from "@/types";

interface CartState {
  items: CartItemClient[];
  isHydrated: boolean;
  isSyncing: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setSyncing: (syncing: boolean) => void;
  addItem: (
    item: Omit<CartItemClient, "quantity"> & { quantity?: number }
  ) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQty: (productId: string, variant?: string) => void;
  decreaseQty: (productId: string, variant?: string) => void;
  clearCart: () => void;
  setCartItems: (items: CartItemClient[]) => void;
}

function isSameCartItem(
  item: CartItemClient,
  productId: string,
  variant?: string
): boolean {
  return (
    item.productId === productId &&
    (item.variant ?? "") === (variant ?? "")
  );
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isHydrated: false,
      isSyncing: false,
      setHasHydrated: (hydrated) => set({ isHydrated: hydrated }),
      setSyncing: (syncing) => set({ isSyncing: syncing }),

      addItem: (incoming) =>
        set((state) => {
          if (incoming.stock <= 0) return state;
          const addQty = Math.max(1, incoming.quantity ?? 1);
          const existingIndex = state.items.findIndex((i) =>
            isSameCartItem(i, incoming.productId, incoming.variant)
          );

          if (existingIndex !== -1) {
            const updated = [...state.items];
            const current = updated[existingIndex];
            const maxStock = incoming.stock;
            updated[existingIndex] = {
              ...current,
              name: incoming.name,
              slug: incoming.slug,
              image: incoming.image,
              price: incoming.price,
              stock: maxStock,
              quantity: Math.min(current.quantity + addQty, maxStock),
            };
            return { items: updated };
          }

          return {
            items: [
              ...state.items,
              {
                ...incoming,
                quantity: Math.min(addQty, incoming.stock),
              },
            ],
          };
        }),

      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (item) => !isSameCartItem(item, productId, variant)
          ),
        })),

      increaseQty: (productId, variant) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (!isSameCartItem(item, productId, variant)) return item;
            if (item.quantity >= item.stock) return item;
            return { ...item, quantity: item.quantity + 1 };
          }),
        })),

      decreaseQty: (productId, variant) =>
        set((state) => ({
          items: state.items
            .map((item) => {
              if (!isSameCartItem(item, productId, variant)) return item;
              return { ...item, quantity: item.quantity - 1 };
            })
            .filter((item) => item.quantity > 0),
        })),

      clearCart: () => set({ items: [] }),

      setCartItems: (items) => set({ items }),
    }),
    {
      name: "shopora-cart",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
