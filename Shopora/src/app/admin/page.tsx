import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  Package,
  RotateCcw,
  ShoppingCart,
  Users,
} from "lucide-react";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { formatDate, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today, highlight: true },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week's Revenue", value: stats.revenue.thisWeek },
    { label: "Last Week's Revenue", value: stats.revenue.lastWeek },
  ];

  const orderStatusCards = [
    { label: "Total Orders", value: stats.orderCounts.total, color: "text-slate-900", href: "/admin/orders" },
    { label: "Pending", value: stats.orderCounts.PENDING, color: "text-amber-600", href: "/admin/orders?status=PENDING" },
    { label: "Confirmed", value: stats.orderCounts.CONFIRMED, color: "text-blue-600", href: "/admin/orders?status=CONFIRMED" },
    { label: "Shipped", value: stats.orderCounts.SHIPPED, color: "text-indigo-600", href: "/admin/orders?status=SHIPPED" },
    { label: "Delivered", value: stats.orderCounts.DELIVERED, color: "text-emerald-600", href: "/admin/orders?status=DELIVERED" },
    { label: "Cancelled", value: stats.orderCounts.CANCELLED, color: "text-slate-600", href: "/admin/orders?status=CANCELLED" },
    { label: "Rejected", value: stats.orderCounts.REJECTED, color: "text-rose-600", href: "/admin/orders?status=REJECTED" },
    {
      label: "Pending Returns",
      value: stats.orderCounts.RETURN_REQUESTED,
      color: "text-orange-600",
      href: "/admin/orders?status=RETURN_REQUESTED",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Dashboard Overview
          </h2>
          <p className="text-sm text-slate-500">
            Live revenue ledger, order pipeline, and inventory health.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/orders"
            className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
          >
            Manage Orders
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* Revenue Ledger Cards */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500">
            <IndianRupee className="h-4 w-4 text-emerald-600" />
            Revenue Ledger (Net Total: {formatPrice(stats.revenue.netTotal)})
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className={`rounded-2xl border p-5 shadow-xs ${
                card.highlight
                  ? "border-indigo-200 bg-indigo-600 text-white"
                  : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <p
                className={`text-xs font-semibold uppercase tracking-wider ${
                  card.highlight ? "text-indigo-100" : "text-slate-500"
                }`}
              >
                {card.label}
              </p>
              <p className="mt-2 text-2xl font-extrabold">
                {formatPrice(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Store Entities & Order Pipeline */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/admin/products"
          className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-200 hover:shadow-sm"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Products
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {stats.totalProducts}
            </p>
          </div>
        </Link>

        <Link
          href="/admin/accounts"
          className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-emerald-200 hover:shadow-sm"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Customers
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {stats.totalCustomers}
            </p>
          </div>
        </Link>

        <Link
          href="/admin/orders?status=RETURN_REQUESTED"
          className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-orange-200 hover:shadow-sm"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <RotateCcw className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pending Returns
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {stats.orderCounts.RETURN_REQUESTED}
            </p>
          </div>
        </Link>
      </section>

      {/* Order Status Breakdown */}
      <section>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500">
          <ShoppingCart className="h-4 w-4 text-indigo-600" />
          Order Status Breakdown
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {orderStatusCards.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs transition-all hover:border-indigo-200 hover:bg-indigo-50/30"
            >
              <p className="text-xs font-medium text-slate-500">{item.label}</p>
              <p className={`mt-1 text-2xl font-extrabold ${item.color}`}>
                {item.value}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Orders & Low Stock Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">
              Recent Orders
            </h3>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No orders placed yet.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold uppercase text-slate-400">
                    <th className="pb-3 pr-4">Order</th>
                    <th className="pb-3 pr-4">Customer</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4 text-right">Total</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        {order.orderNumber}
                        <p className="text-xs font-normal text-slate-400">
                          {formatDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        <p className="font-medium text-slate-800">
                          {order.shippingAddress.fullName}
                        </p>
                        <p>{order.customerEmail}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="py-3 pr-4 text-right font-semibold text-slate-900">
                        {formatPrice(order.totalAmount)}
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-xs font-semibold text-indigo-600 hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Low-Stock Products (&le; 5)
            </h3>
            <Link
              href="/admin/products?statusFilter=low_stock"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              All active products have healthy stock levels.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {stats.lowStockProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {product.category} &bull; {formatPrice(product.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        product.stock === 0
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {product.stock} left
                    </span>
                    <Link
                      href={`/admin/products/${product._id}/edit`}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Restock
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
