import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Truck, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          Our Story
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Built for Reliable Everyday Shopping
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Shopora is a full-stack modern e-commerce store focused on
          transparent pricing, reliable Cash on Delivery fulfillment, verified
          customer reviews, and straightforward order tracking from checkout to
          delivery.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <Truck className="h-6 w-6 text-indigo-600" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">
              Cash on Delivery
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Pay conveniently at your doorstep when your order arrives—no
              upfront card risk.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <ShieldCheck className="h-6 w-6 text-emerald-600" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">
              Verified Reviews
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Only shoppers who have received a delivered order can publish a
              product review.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <Users className="h-6 w-6 text-amber-600" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">
              Customer First
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Cancel pending/confirmed orders anytime or submit a return within
              7 days of delivery.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl bg-indigo-50 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Why Shop With Shopora?
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
              Real-time stock reservation so your confirmed items are always
              available.
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
              Automatic cart synchronization across guest browsing and logged-in
              sessions.
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
              Complete order status history for every milestone.
            </li>
          </ul>
          <div className="mt-6">
            <Link
              href="/products"
              className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Start Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
