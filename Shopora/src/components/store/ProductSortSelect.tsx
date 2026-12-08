"use client";

import { useRouter } from "next/navigation";

export function ProductSortSelect({
  currentSort,
  searchParams,
}: {
  currentSort: string;
  searchParams: Record<string, string | undefined>;
}) {
  const router = useRouter();

  const handleChange = (nextSort: string) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (v && k !== "sort" && k !== "page") {
        params.set(k, v);
      }
    }
    params.set("sort", nextSort);
    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="sort-products"
        className="text-xs font-semibold uppercase tracking-wider text-slate-500"
      >
        Sort by
      </label>
      <select
        id="sort-products"
        value={currentSort}
        onChange={(e) => handleChange(e.target.value)}
        className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
      >
        <option value="newest">Newest Arrivals</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
        <option value="rating">Top Rated</option>
      </select>
    </div>
  );
}
