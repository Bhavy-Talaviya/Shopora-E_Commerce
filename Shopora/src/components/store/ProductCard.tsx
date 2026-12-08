"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import { RatingStars } from "@/components/ui/RatingStars";
import { useSyncedCart, useWishlistActions } from "@/hooks/use-synced-cart";
import { cn, formatPrice } from "@/lib/utils";
import type { ProductDTO } from "@/types";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart } = useSyncedCart();
  const { isWishlisted, toggleWishlist } = useWishlistActions();

  const wishlisted = isWishlisted(product._id);
  const firstInStockVariant = product.variants.find((v) => v.stock > 0);
  const defaultVariant = firstInStockVariant ?? product.variants[0];
  const displayPrice = defaultVariant?.price ?? product.price;
  const availableStock = product.variants.length
    ? firstInStockVariant?.stock ?? 0
    : product.stock;

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > displayPrice
      ? Math.round(
          ((product.compareAtPrice - displayPrice) / product.compareAtPrice) *
            100
        )
      : 0;

  const handleAdd = async () => {
    await addToCart({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] ?? "",
      price: displayPrice,
      variant: defaultVariant?.value,
      stock: availableStock,
      quantity: 1,
    });
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white shadow-xs">
              -{discountPct}%
            </span>
          )}
          {availableStock > 0 && availableStock <= 5 && (
            <span className="rounded-lg bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white shadow-xs">
              Only {availableStock} left
            </span>
          )}
          {availableStock <= 0 && (
            <span className="rounded-lg bg-slate-900/85 px-2 py-0.5 text-xs font-semibold text-white">
              Out of Stock
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border bg-white/90 backdrop-blur-sm transition-colors cursor-pointer",
            wishlisted
              ? "border-rose-200 text-rose-600"
              : "border-slate-200 text-slate-500 hover:text-rose-600"
          )}
        >
          <Heart className={cn("h-4 w-4", wishlisted && "fill-rose-600")} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-medium text-indigo-600">{product.brand}</span>
          <span className="truncate">{product.category}</span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 transition-colors hover:text-indigo-600"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1.5">
          <RatingStars rating={product.averageRating} size="sm" />
          <span className="text-xs text-slate-500">
            ({product.numReviews})
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="text-lg font-bold text-slate-900">
              {formatPrice(displayPrice)}
            </p>
            {product.compareAtPrice && product.compareAtPrice > displayPrice && (
              <p className="text-xs text-slate-400 line-through">
                {formatPrice(product.compareAtPrice)}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={availableStock <= 0}
            onClick={handleAdd}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
