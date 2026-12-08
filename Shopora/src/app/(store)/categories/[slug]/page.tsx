import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, PackageOpen } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import {
  getCategoryBySlug,
  getProducts,
} from "@/lib/services/product.service";

export const revalidate = 60;

interface CategoryDetailsPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    subcategory?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function CategoryDetailsPage({
  params,
  searchParams,
}: CategoryDetailsPageProps) {
  const { slug } = await params;
  const query = await searchParams;

  const category = await getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const sort =
    query.sort === "price_asc" ||
    query.sort === "price_desc" ||
    query.sort === "rating" ||
    query.sort === "newest"
      ? query.sort
      : "newest";

  const page = Number(query.page) || 1;

  const result = await getProducts({
    category: category.name,
    subcategory: query.subcategory,
    sort,
    page,
    limit: 12,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        All Categories
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-3xl font-bold text-slate-900">{category.name}</h1>
          <p className="text-sm text-slate-600">
            Showing {result.pagination.total} products in {category.name}
            {query.subcategory ? ` / ${query.subcategory}` : ""}
          </p>
        </div>

        <div className="mt-4 flex flex-nowrap items-center gap-1.5 overflow-x-auto border-t border-slate-100 pt-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link
            href={`/categories/${slug}`}
            className={`shrink-0 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              !query.subcategory
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            All
          </Link>
          {category.subcategories.map((sub) => (
            <Link
              key={sub}
              href={`/categories/${slug}?subcategory=${encodeURIComponent(sub)}`}
              className={`shrink-0 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                query.subcategory === sub
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {sub}
            </Link>
          ))}
        </div>
      </div>

      {result.products.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No products in this filter"
          description="Try clearing the subcategory filter or exploring all products."
          actionLabel="View All in Category"
          actionHref={`/categories/${slug}`}
          className="mt-8"
        />
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {result.products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          <Pagination
            page={result.pagination.page}
            totalPages={result.pagination.totalPages}
            basePath={`/categories/${slug}`}
            searchParams={{
              subcategory: query.subcategory,
              sort: query.sort,
            }}
          />
        </>
      )}
    </div>
  );
}
