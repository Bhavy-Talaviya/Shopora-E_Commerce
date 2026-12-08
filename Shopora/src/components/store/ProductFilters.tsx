"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ProductFiltersProps {
  categories: string[];
  subcategories: string[];
  brands: string[];
  current: {
    q?: string;
    category?: string;
    subcategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
  };
}

export function ProductFilters({
  categories,
  subcategories,
  brands,
  current,
}: ProductFiltersProps) {
  const router = useRouter();
  const [minPrice, setMinPrice] = useState(current.minPrice ?? "");
  const [maxPrice, setMaxPrice] = useState(current.maxPrice ?? "");

  const pushFilter = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      q: current.q,
      category: current.category,
      subcategory: current.subcategory,
      brand: current.brand,
      minPrice: current.minPrice,
      maxPrice: current.maxPrice,
      sort: current.sort,
      ...updates,
    };

    for (const [k, v] of Object.entries(merged)) {
      if (v && v.trim()) {
        params.set(k, v.trim());
      }
    }
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const handlePriceSubmit = (e: FormEvent) => {
    e.preventDefault();
    pushFilter({
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
    });
  };

  const hasActiveFilters = Boolean(
    current.q ||
      current.category ||
      current.subcategory ||
      current.brand ||
      current.minPrice ||
      current.maxPrice
  );

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
          Filters
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setMinPrice("");
              setMaxPrice("");
              router.push("/products");
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>

      <div className="mt-5 space-y-6">
        {/* Category */}
        <div>
          <label
            htmlFor="filter-category"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={current.category ?? ""}
            onChange={(e) =>
              pushFilter({
                category: e.target.value || undefined,
                subcategory: undefined,
              })
            }
            className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Subcategory */}
        {subcategories.length > 0 && (
          <div>
            <label
              htmlFor="filter-subcategory"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Subcategory
            </label>
            <select
              id="filter-subcategory"
              value={current.subcategory ?? ""}
              onChange={(e) =>
                pushFilter({ subcategory: e.target.value || undefined })
              }
              className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="">All Subcategories</option>
              {subcategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Brand */}
        <div>
          <label
            htmlFor="filter-brand"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Brand
          </label>
          <select
            id="filter-brand"
            value={current.brand ?? ""}
            onChange={(e) => pushFilter({ brand: e.target.value || undefined })}
            className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Brands</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <form onSubmit={handlePriceSubmit}>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Price Range (₹)
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min"
              aria-label="Minimum price"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max"
              aria-label="Maximum price"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <Button type="submit" variant="outline" size="sm" className="mt-2.5 w-full">
            Apply Price
          </Button>
        </form>
      </div>
    </aside>
  );
}
