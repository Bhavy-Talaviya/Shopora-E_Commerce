import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductFilters } from "@/components/store/ProductFilters";
import { ProductSortSelect } from "@/components/store/ProductSortSelect";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import {
  getFilterOptions,
  getProducts,
} from "@/lib/services/product.service";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All Products",
};

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    subcategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    featured?: string;
    page?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const query = await searchParams;

  const sort =
    query.sort === "price_asc" ||
    query.sort === "price_desc" ||
    query.sort === "rating" ||
    query.sort === "newest"
      ? query.sort
      : "newest";

  const [productsResult, filterOptions] = await Promise.all([
    getProducts({
      q: query.q,
      category: query.category,
      subcategory: query.subcategory,
      brand: query.brand,
      minPrice: query.minPrice ? Number(query.minPrice) : undefined,
      maxPrice: query.maxPrice ? Number(query.maxPrice) : undefined,
      sort,
      featured: query.featured === "true",
      page: Number(query.page) || 1,
      limit: 12,
    }),
    getFilterOptions(query.category),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {query.q
              ? `Search results for "${query.q}"`
              : query.category
              ? query.category
              : "All Products"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {productsResult.products.length} of{" "}
            {productsResult.pagination.total} active products
          </p>
        </div>

        <ProductSortSelect currentSort={sort} searchParams={query} />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <ProductFilters
            categories={filterOptions.categories}
            subcategories={filterOptions.subcategories}
            brands={filterOptions.brands}
            current={query}
          />
        </div>

        <div className="lg:col-span-9">
          {productsResult.products.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No matching products found"
              description="Try adjusting your search keywords, brand, or price range filters."
              actionLabel="Clear Filters"
              actionHref="/products"
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {productsResult.products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              <Pagination
                page={productsResult.pagination.page}
                totalPages={productsResult.pagination.totalPages}
                basePath="/products"
                searchParams={query}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
