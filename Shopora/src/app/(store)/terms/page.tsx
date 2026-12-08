import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
        <h1 className="text-3xl font-bold text-slate-900">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-lg font-semibold text-slate-900">
              1. Orders &amp; Cash on Delivery
            </h2>
            <p className="mt-2">
              All orders placed on Shopora are fulfilled via Cash on Delivery
              (COD). Prices are verified on the server at the time of checkout.
              Orders above ₹999 qualify for free shipping; otherwise a standard
              shipping fee of ₹79 applies.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900">
              2. Cancellations
            </h2>
            <p className="mt-2">
              Customers may cancel an order while its status is PENDING or
              CONFIRMED by providing a valid cancellation reason. Once an order
              is SHIPPED, cancellation is no longer available.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900">
              3. 7-Day Return Policy
            </h2>
            <p className="mt-2">
              Delivered orders are eligible for a return request within 7 days
              of the delivery date. Return requests require a reason and are
              reviewed by store administrators before stock restoration and
              refund recording.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900">
              4. Product Reviews
            </h2>
            <p className="mt-2">
              To keep ratings trustworthy, only verified buyers who have a
              delivered order containing the product may submit one review per
              product.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
