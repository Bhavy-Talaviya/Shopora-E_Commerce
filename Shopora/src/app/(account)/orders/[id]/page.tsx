import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Clock, MapPin } from "lucide-react";
import { OrderActionsClient } from "@/components/orders/OrderActionsClient";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  isWithinReturnWindow,
  ORDER_STATUS_META,
} from "@/lib/order-status";
import { getOrderByIdForUser } from "@/lib/services/order.service";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;

  let order;
  try {
    order = await getOrderByIdForUser(id, user.id, user.role);
  } catch {
    notFound();
  }

  if (!order) {
    notFound();
  }

  const canReturn =
    order.status === "DELIVERED" && isWithinReturnWindow(order.deliveredAt);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Order Details
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Placed on {formatDateTime(order.createdAt)} &bull; Cash on Delivery
          </p>
        </div>

        <div className="text-right">
          <OrderStatusBadge status={order.status} />
          <p className="mt-1.5 text-xs text-slate-500">
            {ORDER_STATUS_META[order.status].description}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Items & Timeline */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              Items Ordered ({order.items.length})
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.variant ? `Variant: ${item.variant} • ` : ""}
                      Unit Price: {formatPrice(item.price)} &bull; Qty:{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <OrderActionsClient
            orderId={order._id}
            status={order.status}
            canReturn={canReturn}
          />

          {/* Status History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Clock className="h-4 w-4 text-indigo-600" />
              Order Status Timeline
            </h2>
            <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-4">
              {order.statusHistory.map((entry, idx) => (
                <li key={idx} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-indigo-600 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderStatusBadge status={entry.status} />
                    <span className="text-xs text-slate-400">
                      {formatDateTime(entry.changedAt)}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      by {entry.changedByRole}
                    </span>
                  </div>
                  {entry.reason && (
                    <p className="mt-1 text-xs text-slate-600">
                      Note: {entry.reason}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Address & Summary */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <MapPin className="h-4 w-4 text-indigo-600" />
              Shipping Address
            </h2>
            <div className="mt-3 space-y-1 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.address}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
                {order.shippingAddress.pincode}
              </p>
              <p className="pt-1 text-xs font-medium text-slate-500">
                Phone: {order.shippingAddress.phone}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              Payment Summary
            </h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping Fee</span>
                <span>
                  {order.shippingFee === 0
                    ? "Free"
                    : formatPrice(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
                <span>Total</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
