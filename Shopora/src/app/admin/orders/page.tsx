import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { Pagination } from "@/components/ui/Pagination";
import { ORDER_STATUSES } from "@/lib/order-status";
import { getAdminOrders } from "@/lib/services/order.service";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";
import type { OrderStatus } from "@/types";

export const dynamic = "force-dynamic";

interface AdminOrdersPageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    page?: string;
  }>;
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const query = await searchParams;
  const statusFilter: OrderStatus | "ALL" =
    query.status && ORDER_STATUSES.includes(query.status as OrderStatus)
      ? (query.status as OrderStatus)
      : "ALL";

  const result = await getAdminOrders({
    q: query.q,
    status: statusFilter,
    page: Number(query.page) || 1,
    limit: 12,
  });

  const quickStatuses: (OrderStatus | "ALL")[] = [
    "ALL",
    "PENDING",
    "CONFIRMED",
    "SHIPPED",
    "DELIVERED",
    "RETURN_REQUESTED",
    "CANCELLED",
  ];
  const hasFilters = Boolean(query.q || statusFilter !== "ALL");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Order Management</h2>
        <p className="text-sm text-slate-500">
          {result.pagination.total} matching orders
        </p>
      </div>

      {/* Quick Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {quickStatuses.map((status) => {
          const active = statusFilter === status;
          const href =
            status === "ALL"
              ? query.q
                ? `/admin/orders?q=${encodeURIComponent(query.q)}`
                : "/admin/orders"
              : `/admin/orders?status=${status}${
                  query.q ? `&q=${encodeURIComponent(query.q)}` : ""
                }`;
          return (
            <Link
              key={status}
              href={href}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              {status === "ALL" ? "All Orders" : status.replace(/_/g, " ")}
            </Link>
          );
        })}
      </div>

      {/* Search & Status Filter */}
      <form
        method="GET"
        action="/admin/orders"
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-4"
      >
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            name="q"
            defaultValue={query.q ?? ""}
            placeholder="Search order #, customer email, or name..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          name="status"
          defaultValue={statusFilter}
          className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <button
            type="submit"
            className="h-10 flex-1 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Apply Filter
          </button>
          {hasFilters && (
            <Link
              href="/admin/orders"
              title="Reset filters"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
            </Link>
          )}
        </div>
      </form>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <th className="px-4 py-3.5">Order #</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Items</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No orders found.
                  </td>
                </tr>
              ) : (
                result.orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {order.orderNumber}
                      <p className="text-xs font-normal text-slate-400">
                        {formatDateTime(order.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900">
                        {order.shippingAddress.fullName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.customerEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {order.items.reduce((acc, i) => acc + i.quantity, 0)}{" "}
                      items
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        page={result.pagination.page}
        totalPages={result.pagination.totalPages}
        basePath="/admin/orders"
        searchParams={query}
      />
    </div>
  );
}
