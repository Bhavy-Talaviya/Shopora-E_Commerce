import Link from "next/link";
import {
  Banknote,
  Mail,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

const VALUE_PROPS = [
  {
    icon: Truck,
    title: "Free Delivery Above ₹999",
    subtitle: "Fast shipping across India",
    iconBg: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: Banknote,
    title: "Cash on Delivery",
    subtitle: "Pay securely at your doorstep",
    iconBg: "bg-sky-50 text-sky-600",
  },
  {
    icon: RotateCcw,
    title: "7-Day Easy Returns",
    subtitle: "Hassle-free requests via My Orders",
    iconBg: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: ShieldCheck,
    title: "Verified Quality & Reviews",
    subtitle: "100% authentic buyer ratings",
    iconBg: "bg-amber-50 text-amber-600",
  },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-100/90">
      {/* Value Propositions */}
      <div className="border-b border-slate-200/80 bg-indigo-50/50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          {VALUE_PROPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-12 sm:px-6 lg:px-8">
        <div className="lg:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Shop<span className="text-indigo-600">ora</span>
            </span>
          </Link>
          <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-slate-600">
            Curated electronics, apparel, home essentials, and lifestyle gear
            delivered across India with reliable Cash on Delivery.
          </p>

          <div className="mt-5 space-y-2 text-xs text-slate-500">
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
              support@shopora.com
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
              +91 1800-000-1234 (Mon&ndash;Sat, 9 AM &ndash; 6 PM)
            </p>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Shop
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
            <li>
              <Link
                href="/products"
                className="transition-colors hover:text-indigo-600"
              >
                All Products
              </Link>
            </li>
            <li>
              <Link
                href="/categories"
                className="transition-colors hover:text-indigo-600"
              >
                Browse Categories
              </Link>
            </li>
            <li>
              <Link
                href="/categories/electronics"
                className="transition-colors hover:text-indigo-600"
              >
                Electronics
              </Link>
            </li>
            <li>
              <Link
                href="/categories/fashion"
                className="transition-colors hover:text-indigo-600"
              >
                Fashion
              </Link>
            </li>
            <li>
              <Link
                href="/categories/home-living"
                className="transition-colors hover:text-indigo-600"
              >
                Home &amp; Living
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Customer Account
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
            <li>
              <Link
                href="/cart"
                className="transition-colors hover:text-indigo-600"
              >
                Shopping Cart
              </Link>
            </li>
            <li>
              <Link
                href="/wishlist"
                className="transition-colors hover:text-indigo-600"
              >
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link
                href="/orders"
                className="transition-colors hover:text-indigo-600"
              >
                My Orders
              </Link>
            </li>
            <li>
              <Link
                href="/checkout"
                className="transition-colors hover:text-indigo-600"
              >
                Checkout
              </Link>
            </li>
            <li>
              <Link
                href="/login"
                className="transition-colors hover:text-indigo-600"
              >
                Sign In / Register
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Company &amp; Support
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
            <li>
              <Link
                href="/about"
                className="transition-colors hover:text-indigo-600"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="transition-colors hover:text-indigo-600"
              >
                Contact &amp; Support
              </Link>
            </li>
            <li>
              <Link
                href="/terms"
                className="transition-colors hover:text-indigo-600"
              >
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link
                href="/admin/login"
                className="transition-colors hover:text-indigo-600"
              >
                Admin Portal
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-slate-200 bg-slate-200/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; {new Date().getFullYear()} Shopora. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4 font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] text-slate-700">
              <Banknote className="h-3.5 w-3.5 text-emerald-600" />
              Cash on Delivery
            </span>
            <Link href="/terms" className="hover:text-slate-900">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-slate-900">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
