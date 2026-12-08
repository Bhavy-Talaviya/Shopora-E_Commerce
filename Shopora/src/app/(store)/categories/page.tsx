import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { getCategoriesWithStats } from "@/lib/services/product.service";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Categories",
};

export default async function CategoriesPage() {
  const categories = await getCategoriesWithStats();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
          <Layers className="h-3.5 w-3.5" />
          Browse by Department
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">
          All Categories
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Explore every department and jump straight into curated subcategories.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.slug}
            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <Link
              href={`/categories/${cat.slug}`}
              className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-100"
            >
              {cat.image && (
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/10 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                <div>
                  <h2 className="text-xl font-bold">{cat.name}</h2>
                  <p className="text-xs text-slate-200">
                    {cat.productCount} active{" "}
                    {cat.productCount === 1 ? "item" : "items"}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <div className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Subcategories
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {cat.subcategories.map((sub) => (
                  <Link
                    key={sub}
                    href={`/categories/${cat.slug}?subcategory=${encodeURIComponent(sub)}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {sub}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
