import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, MapPin, Package } from "lucide-react";
import { AdminOrderStatusForm } from "@/components/admin/AdminOrderStatusForm";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { requireAdmin } from "@/lib/auth-helpers";
import { getOrderByIdForUser } from "@/lib/services/order.service";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  const order = await getOrderByIdForUser(id, admin.id, admin.role);
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Admin Order View
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            {order.orderNumber}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Customer: {order.customerEmail} &bull; Placed:{" "}
            {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {order.stockRestored && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              Stock Restored
            </span>
          )}
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">
              Ordered Items
            </h3>
            <div className="mt-4 divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <Package className="h-5 w-5 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.variant ? `Variant: ${item.variant} • ` : ""}
                      {formatPrice(item.price)} &times; {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>
                  {order.shippingFee === 0
                    ? "Free"
                    : formatPrice(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold text-slate-900">
                <span>Total (COD)</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Clock className="h-4 w-4 text-indigo-600" />
              Status History
            </h3>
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
                      ({entry.changedByRole})
                    </span>
                  </div>
                  {entry.reason && (
                    <p className="mt-1 text-xs text-slate-600">
                      Reason: {entry.reason}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <AdminOrderStatusForm
            orderId={order._id}
            currentStatus={order.status}
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <MapPin className="h-4 w-4 text-indigo-600" />
              Shipping Destination
            </h3>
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
        </div>
      </div>
    </div>
  );
}
