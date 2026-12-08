import type { Metadata } from "next";
import { Heart } from "lucide-react";
import { getWishlistProductsAction } from "@/actions/wishlist.actions";
import { ProductCard } from "@/components/store/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Wishlist",
};

export default async function WishlistPage() {
  const res = await getWishlistProductsAction();
  const products = res.success && res.data ? res.data : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-bold text-slate-900">Saved Wishlist</h1>
        <p className="mt-1 text-sm text-slate-600">
          {products.length} {products.length === 1 ? "item" : "items"} saved for
          later
        </p>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any product to save it here for quick access."
          actionLabel="Discover Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
