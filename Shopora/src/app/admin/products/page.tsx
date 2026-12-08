import Image from "next/image";
import Link from "next/link";
import { Package, Plus, RotateCcw, Search } from "lucide-react";
import { AdminProductActions } from "@/components/admin/AdminProductActions";
import { Pagination } from "@/components/ui/Pagination";
import {
  getFilterOptions,
  getProducts,
} from "@/lib/services/product.service";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface AdminProductsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    statusFilter?: string;
    page?: string;
  }>;
}

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  const query = await searchParams;
  const statusFilter =
    query.statusFilter === "active" ||
    query.statusFilter === "inactive" ||
    query.statusFilter === "low_stock" ||
    query.statusFilter === "out_of_stock"
      ? query.statusFilter
      : "all";

  const [result, filterOpts] = await Promise.all([
    getProducts({
      q: query.q,
      category: query.category,
      includeInactive: true,
      statusFilter,
      page: Number(query.page) || 1,
      limit: 12,
    }),
    getFilterOptions(),
  ]);

  const hasActiveFilters = Boolean(
    query.q || query.category || statusFilter !== "all"
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Product Management
          </h2>
          <p className="text-sm text-slate-500">
            {result.pagination.total} matching products in catalog
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {/* Search & Filters */}
      <form
        method="GET"
        action="/admin/products"
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-4"
      >
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            name="q"
            defaultValue={query.q ?? ""}
            placeholder="Search by product name or brand..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          name="category"
          defaultValue={query.category ?? ""}
          className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
        >
          <option value="">All Categories</option>
          {filterOpts.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            name="statusFilter"
            defaultValue={statusFilter}
            className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="low_stock">Low Stock (&le; 5)</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
          <button
            type="submit"
            className="h-10 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Filter
          </button>
          {hasActiveFilters && (
            <Link
              href="/admin/products"
              title="Reset filters"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
            </Link>
          )}
        </div>
      </form>

      {/* Products Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.products.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No products matched your filters.
                  </td>
                </tr>
              ) : (
                result.products.map((product) => (
                  <tr key={product._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                          {product.images[0] ? (
                            <Image
                              src={product.images[0]}
                              alt={product.name}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          ) : (
                            <Package className="h-5 w-5 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="max-w-xs truncate font-semibold text-slate-900">
                              {product.name}
                            </p>
                            {product.isFeatured && (
                              <span className="shrink-0 rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                Featured
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {product.brand}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {product.category}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.stock === 0
                            ? "bg-rose-100 text-rose-700"
                            : product.stock <= 5
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminProductActions
                        productId={product._id}
                        productSlug={product.slug}
                        productName={product.name}
                        isActive={product.isActive}
                      />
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
        basePath="/admin/products"
        searchParams={query}
      />
    </div>
  );
}
