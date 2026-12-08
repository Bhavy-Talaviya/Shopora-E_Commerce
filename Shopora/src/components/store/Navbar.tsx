"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Heart,
  Home,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  User as UserIcon,
  X,
  ChevronDown,
} from "lucide-react";
import { clearSessionSyncFlag } from "@/components/providers/app-providers";
import { useSyncedCart, useWishlistActions } from "@/hooks/use-synced-cart";
import { useCartStore } from "@/lib/stores/cart-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { cn, slugify } from "@/lib/utils";

const NAV_CATEGORIES = [
  "Electronics",
  "Fashion",
  "Home & Living",
  "Sports & Fitness",
  "Beauty & Personal Care",
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { totalCount, isHydrated } = useSyncedCart();
  const { productIds: wishlistIds } = useWishlistActions();

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    clearSessionSyncFlag();
    useCartStore.getState().clearCart();
    useWishlistStore.getState().clearWishlist();
    await signOut({ redirect: false });
    window.location.assign("/");
  };

  const isAuthenticated = status === "authenticated" && Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Announcement Bar */}
      <div className="bg-slate-900 px-4 py-1.5 text-center text-xs font-medium text-slate-200">
        Free shipping on orders above ₹999 &bull; Cash on Delivery available &bull; 7-Day Easy Returns
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Shop<span className="text-indigo-600">ora</span>
            </span>
          </Link>
        </div>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden flex-1 max-w-xl items-center lg:flex"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, brands, or categories..."
              aria-label="Search products"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-20 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 cursor-pointer"
            >
              Search
            </button>
          </div>
        </form>

        {/* Action Icons + Account */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-rose-600"
          >
            <Heart className="h-5 w-5" />
            {isAuthenticated && wishlistIds.length > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className="relative inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-slate-700 transition-colors hover:bg-slate-50 hover:text-indigo-600"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden text-sm font-medium sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[11px] font-bold text-white">
              {isHydrated ? totalCount : 0}
            </span>
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="hidden h-10 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 sm:inline-flex"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </Link>
              )}
              <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                  {session.user.name?.charAt(0).toUpperCase() ?? "U"}
                </span>
                <span className="hidden max-w-28 truncate md:inline">
                  {session.user.name}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {accountMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setAccountMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-40 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {session.user.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {session.user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      {isAdmin ? (
                        <Link
                          href="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      ) : (
                        <>
                          <Link
                            href="/orders"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            <Package className="h-4 w-4 text-slate-500" />
                            My Orders
                          </Link>
                          <Link
                            href="/wishlist"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            <Heart className="h-4 w-4 text-slate-500" />
                            Wishlist
                          </Link>
                        </>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
              </div>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/admin/login"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                Admin
              </Link>
              <Link
                href="/login"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <UserIcon className="h-4 w-4" />
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Category Navigation Bar (Desktop) */}
      <nav
        aria-label="Store categories"
        className="hidden border-t border-slate-100 bg-slate-50/70 lg:block"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-5 text-sm font-medium text-slate-600 whitespace-nowrap">
            <Link
              href="/"
              className={cn(
                "inline-flex items-center gap-1.5 transition-colors hover:text-indigo-600",
                pathname === "/"
                  ? "font-semibold text-indigo-600"
                  : "text-slate-700"
              )}
            >
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>
            <Link
              href="/products"
              className={cn(
                "transition-colors hover:text-indigo-600",
                pathname === "/products"
                  ? "font-semibold text-indigo-600"
                  : "text-slate-900"
              )}
            >
              All Products
            </Link>
            <Link
              href="/categories"
              className={cn(
                "transition-colors hover:text-indigo-600",
                pathname === "/categories" && "font-semibold text-indigo-600"
              )}
            >
              Categories
            </Link>
            {NAV_CATEGORIES.map((category) => {
              const catSlug = slugify(category);
              const catHref = `/categories/${catSlug}`;
              return (
                <Link
                  key={category}
                  href={catHref}
                  className={cn(
                    "transition-colors hover:text-indigo-600",
                    pathname === catHref && "font-semibold text-indigo-600"
                  )}
                >
                  {category}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
            <Link href="/about" className="hover:text-slate-900">
              About
            </Link>
            <Link href="/contact" className="hover:text-slate-900">
              Support
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </form>

          <div className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-slate-50",
                pathname === "/" && "bg-indigo-50 font-semibold text-indigo-600"
              )}
            >
              <Home className="h-4 w-4" />
              Home
            </Link>
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "rounded-xl px-3 py-2 hover:bg-slate-50",
                pathname === "/products" && "bg-indigo-50 font-semibold text-indigo-600"
              )}
            >
              All Products
            </Link>
            <Link
              href="/categories"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2 hover:bg-slate-50"
            >
              All Categories
            </Link>
            {NAV_CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/categories/${slugify(category)}`}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-slate-600 hover:bg-slate-50"
              >
                {category}
              </Link>
            ))}
          </div>

          {!isAuthenticated && (
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
              <Link
                href="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
              >
                Admin
              </Link>
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-600 text-xs font-semibold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
