"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowRight,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSyncedCart } from "@/hooks/use-synced-cart";
import { toast } from "@/lib/stores/toast-store";
import {
  calculateShippingFee,
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/utils";

export default function CartPage() {
  const router = useRouter();
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const {
    items,
    subtotal,
    totalCount,
    isHydrated,
    isSyncing,
    increaseQty,
    decreaseQty,
    removeFromCart,
    clearCartAndSync,
  } = useSyncedCart();

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      toast(
        "Please sign in first",
        "info",
        "Sign in or create an account to continue to checkout."
      );
      router.push("/login?callbackUrl=%2Fcheckout&reason=checkout");
      return;
    }
    router.push("/checkout");
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-48" />
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  const shippingFee = calculateShippingFee(subtotal);
  const grandTotal = subtotal + shippingFee;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Shopping Cart</h1>
          <p className="mt-1 text-sm text-slate-600">
            {totalCount} {totalCount === 1 ? "item" : "items"} in your cart
            {isSyncing ? " • Syncing..." : ""}
          </p>
        </div>

        {items.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearCartAndSync}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="h-4 w-4" />
            Clear Cart
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Browse our curated catalog and add items to your cart to get started."
          actionLabel="Explore Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant ?? "default"}`}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="line-clamp-1 text-base font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {item.name}
                  </Link>
                  {item.variant && (
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      Variant: {item.variant}
                    </p>
                  )}
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {formatPrice(item.price)}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {item.stock} available in stock
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex h-9 items-center rounded-xl border border-slate-200 bg-slate-50 px-1">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => decreaseQty(item.productId, item.variant)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-white cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={item.quantity >= item.stock}
                      onClick={() => increaseQty(item.productId, item.variant)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="w-24 text-right text-base font-bold text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => removeFromCart(item.productId, item.variant)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

              <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <div className="flex items-center gap-2 font-medium text-slate-800">
                  <Truck className="h-4 w-4 text-indigo-600 shrink-0" />
                  {remainingForFreeShipping === 0
                    ? "You qualify for FREE shipping!"
                    : `Add ${formatPrice(remainingForFreeShipping)} more for FREE shipping`}
                </div>
              </div>

              <div className="mt-5 space-y-3 border-b border-slate-100 pb-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping Fee</span>
                  <span className="font-semibold text-slate-900">
                    {shippingFee === 0 ? (
                      <span className="text-emerald-600">Free</span>
                    ) : (
                      formatPrice(shippingFee)
                    )}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-base font-bold text-slate-900">
                <span>Total</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Payment method: Cash on Delivery (COD)
              </p>

              <Button
                type="button"
                size="lg"
                onClick={handleProceedToCheckout}
                className="mt-6 w-full"
              >
                {!isAuthenticated && <Lock className="h-4 w-4" />}
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>

              {status === "unauthenticated" && (
                <p className="mt-2.5 text-center text-xs text-slate-500">
                  Please sign in first to continue to checkout. Your cart stays saved.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
