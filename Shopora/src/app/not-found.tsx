import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <SearchX className="h-8 w-8" />
      </div>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wider text-indigo-600">
        404 — Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The product or page you are looking for may have been moved or is no
        longer available.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Go Home
        </Link>
        <Link
          href="/products"
          className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
