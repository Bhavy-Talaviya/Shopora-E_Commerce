import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { Pagination } from "@/components/ui/Pagination";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getUserOrders } from "@/lib/services/order.service";
import { formatDate, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Orders",
};

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/orders");

  const { page } = await searchParams;
  const result = await getUserOrders(user.id, Number(page) || 1, 10);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-bold text-slate-900">My Orders</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track active shipments, cancel eligible orders, or request a 7-day
          return.
        </p>
      </div>

      {result.orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="You haven't placed any orders yet. Explore our store to find something you love."
          actionLabel="Shop Now"
          actionHref="/products"
        />
      ) : (
        <>
          <div className="space-y-4">
            {result.orders.map((order) => (
              <div
                key={order._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Order #
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        {order.orderNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Placed On
                      </p>
                      <p className="text-sm font-medium text-slate-700">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Total (COD)
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>
                  </div>

                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3 overflow-x-auto">
                    {order.items.slice(0, 3).map((item, idx) => (
                      <div
                        key={`${item.productId}-${idx}`}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 pr-3"
                      >
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-l-xl bg-slate-200">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="max-w-44">
                          <p className="truncate text-xs font-semibold text-slate-800">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <span className="text-xs font-medium text-slate-500">
                        +{order.items.length - 3} more
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/orders/${order._id}`}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Order Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={result.pagination.page}
            totalPages={result.pagination.totalPages}
            basePath="/orders"
          />
        </>
      )}
    </div>
  );
}
