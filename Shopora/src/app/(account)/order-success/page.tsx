import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getOrderByIdForUser } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmed",
};

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { orderId } = await searchParams;
  if (!orderId) redirect("/orders");

  const order = await getOrderByIdForUser(orderId, user.id, user.role);
  if (!order) redirect("/orders");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-3xl font-bold text-slate-900">
            Order Placed Successfully!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Thank you for shopping with Shopora. Your Cash on Delivery order is
            now pending confirmation.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Order Number
              </p>
              <p className="text-lg font-bold text-slate-900">
                {order.orderNumber}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          <div className="mt-4 space-y-2 text-sm">
            {order.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex justify-between text-slate-700"
              >
                <span>
                  {item.name}
                  {item.variant ? ` (${item.variant})` : ""} &times;{" "}
                  {item.quantity}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
            <span>Total Payable (Cash on Delivery)</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/orders/${order._id}`}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Package className="h-4 w-4" />
            View Order Details
          </Link>
          <Link
            href="/products"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
