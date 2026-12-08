"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, CheckCircle2, Lock, ShoppingBag } from "lucide-react";
import { placeOrderAction } from "@/actions/order.actions";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useCartStore } from "@/lib/stores/cart-store";
import { toast } from "@/lib/stores/toast-store";
import { calculateShippingFee, formatPrice } from "@/lib/utils";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/checkout";
import type { CartItemClient } from "@/types";

export function CheckoutForm({
  initialServerItems,
  defaultName,
}: {
  initialServerItems: CartItemClient[];
  defaultName: string;
}) {
  const router = useRouter();
  const storeItems = useCartStore((s) => s.items);
  const isSyncing = useCartStore((s) => s.isSyncing);
  const isHydrated = useCartStore((s) => s.isHydrated);
  const [serverError, setServerError] = useState<string | null>(null);

  const items =
    storeItems.length > 0 ? storeItems : initialServerItems;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  if (!isHydrated || isSyncing) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          Preparing your checkout items...
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="No items ready for checkout"
        description="Your cart is currently empty. Add products before proceeding to checkout."
        actionLabel="Browse Products"
        actionHref="/products"
      />
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const totalAmount = subtotal + shippingFee;

  const onSubmit = async (data: ShippingAddressInput) => {
    setServerError(null);
    const res = await placeOrderAction(data);
    if (!res.success || !res.data) {
      const msg = res.error ?? "Could not place your order";
      setServerError(msg);
      toast(msg, "error");
      return;
    }

    useCartStore.getState().clearCart();
    toast(
      "Order placed!",
      "success",
      `Order ${res.data.orderNumber} confirmed as Cash on Delivery.`
    );
    router.push(`/order-success?orderId=${res.data._id}`);
    router.refresh();
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Shipping Form */}
      <div className="lg:col-span-7">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <h2 className="text-xl font-bold text-slate-900">
            Delivery Address
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter the recipient details for Cash on Delivery fulfillment.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {serverError}
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-1">
              <label
                htmlFor="checkout-fullName"
                className="block text-sm font-medium text-slate-700"
              >
                Full Name
              </label>
              <input
                id="checkout-fullName"
                type="text"
                {...register("fullName")}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-1">
              <label
                htmlFor="checkout-phone"
                className="block text-sm font-medium text-slate-700"
              >
                Phone Number (10 digits)
              </label>
              <input
                id="checkout-phone"
                type="tel"
                inputMode="numeric"
                {...register("phone")}
                placeholder="9876543210"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-address"
                className="block text-sm font-medium text-slate-700"
              >
                Street Address, House / Apartment No.
              </label>
              <textarea
                id="checkout-address"
                rows={3}
                {...register("address")}
                placeholder="Flat 402, Greenview Residency, MG Road"
                className="mt-1.5 w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.address && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.address.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-city"
                className="block text-sm font-medium text-slate-700"
              >
                City
              </label>
              <input
                id="checkout-city"
                type="text"
                {...register("city")}
                placeholder="Bengaluru"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.city && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-state"
                className="block text-sm font-medium text-slate-700"
              >
                State
              </label>
              <input
                id="checkout-state"
                type="text"
                {...register("state")}
                placeholder="Karnataka"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.state && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.state.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-pincode"
                className="block text-sm font-medium text-slate-700"
              >
                Pincode (6 digits)
              </label>
              <input
                id="checkout-pincode"
                type="text"
                inputMode="numeric"
                {...register("pincode")}
                placeholder="560001"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.pincode && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.pincode.message}
                </p>
              )}
            </div>
          </div>

          {/* Payment Method (Cash on Delivery Only) */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h3 className="text-base font-bold text-slate-900">
              Payment Method
            </h3>
            <div className="mt-3 flex items-center justify-between rounded-2xl border-2 border-indigo-600 bg-indigo-50/50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <Banknote className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Cash on Delivery (COD)
                  </p>
                  <p className="text-xs text-slate-600">
                    Pay in cash or UPI upon delivery at your doorstep
                  </p>
                </div>
              </div>
              <CheckCircle2 className="h-5 w-5 text-indigo-600" />
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            isLoading={isSubmitting}
            className="mt-8 w-full"
          >
            <Lock className="h-4 w-4" />
            Place COD Order ({formatPrice(totalAmount)})
          </Button>
        </form>
      </div>

      {/* Order Items Summary */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <Link
              href="/cart"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Edit Cart
            </Link>
          </div>

          <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant ?? "default"}`}
                className="flex items-center gap-3"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.variant ? `${item.variant} • ` : ""}Qty:{" "}
                    {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-bold text-slate-900">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">
                {formatPrice(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className="font-semibold text-slate-900">
                {shippingFee === 0 ? (
                  <span className="text-emerald-600">Free</span>
                ) : (
                  formatPrice(shippingFee)
                )}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
              <span>Total Payable (COD)</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
