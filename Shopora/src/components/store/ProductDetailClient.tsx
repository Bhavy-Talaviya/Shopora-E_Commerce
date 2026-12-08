"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { RatingStars } from "@/components/ui/RatingStars";
import { useSyncedCart, useWishlistActions } from "@/hooks/use-synced-cart";
import { cn, formatPrice } from "@/lib/utils";
import type { ProductDTO } from "@/types";

export function ProductDetailClient({ product }: { product: ProductDTO }) {
  const { addToCart } = useSyncedCart();
  const { isWishlisted, toggleWishlist } = useWishlistActions();

  const [selectedImage, setSelectedImage] = useState(0);
  const firstInStockIdx = product.variants.findIndex((v) => v.stock > 0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(
    firstInStockIdx >= 0 ? firstInStockIdx : 0
  );
  const [quantity, setQuantity] = useState(1);

  const activeVariant = product.variants[selectedVariantIdx];
  const activePrice = activeVariant?.price ?? product.price;
  const activeStock = product.variants.length
    ? activeVariant?.stock ?? 0
    : product.stock;

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > activePrice
      ? Math.round(
          ((product.compareAtPrice - activePrice) / product.compareAtPrice) *
            100
        )
      : 0;

  const wishlisted = isWishlisted(product._id);

  const handleAddToCart = async () => {
    await addToCart({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] ?? "",
      price: activePrice,
      variant: activeVariant?.value,
      stock: activeStock,
      quantity,
    });
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Gallery */}
      <div className="lg:col-span-6">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <Image
            src={product.images[selectedImage] ?? product.images[0]}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 550px"
            className="object-cover"
          />
          {discountPct > 0 && (
            <span className="absolute left-4 top-4 rounded-xl bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
              Save {discountPct}%
            </span>
          )}
        </div>

        {product.images.length > 1 && (
          <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
            {product.images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setSelectedImage(idx)}
                className={cn(
                  "relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-white transition-all cursor-pointer",
                  selectedImage === idx
                    ? "border-indigo-600 ring-2 ring-indigo-600/20"
                    : "border-slate-200 opacity-75 hover:opacity-100"
                )}
              >
                <Image
                  src={img}
                  alt={`${product.name} view ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info & Purchase Panel */}
      <div className="lg:col-span-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {product.brand}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {product.category}
              {product.subcategory ? ` / ${product.subcategory}` : ""}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-2.5">
            <RatingStars rating={product.averageRating} size="md" />
            <span className="text-sm font-medium text-slate-700">
              {product.averageRating.toFixed(1)}
            </span>
            <span className="text-sm text-slate-500">
              ({product.numReviews}{" "}
              {product.numReviews === 1 ? "review" : "reviews"})
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3 border-y border-slate-100 py-4">
            <span className="text-3xl font-extrabold text-slate-900">
              {formatPrice(activePrice)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > activePrice && (
              <span className="text-base text-slate-400 line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
            <span
              className={cn(
                "ml-auto rounded-full px-3 py-1 text-xs font-semibold",
                activeStock > 5
                  ? "bg-emerald-50 text-emerald-700"
                  : activeStock > 0
                  ? "bg-amber-50 text-amber-700"
                  : "bg-rose-50 text-rose-700"
              )}
            >
              {activeStock > 0
                ? `${activeStock} in stock`
                : "Out of stock"}
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Select {product.variants[0].name}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {product.variants.map((variant, idx) => {
                  const isSelected = idx === selectedVariantIdx;
                  const out = variant.stock <= 0;
                  return (
                    <button
                      key={`${variant.name}-${variant.value}`}
                      type="button"
                      disabled={out}
                      onClick={() => {
                        setSelectedVariantIdx(idx);
                        setQuantity(1);
                      }}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all cursor-pointer",
                        isSelected
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
                        out && "cursor-not-allowed opacity-45 line-through"
                      )}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                      {variant.value}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex h-11 items-center rounded-xl border border-slate-200 bg-slate-50 px-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-white disabled:opacity-40 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= activeStock}
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, activeStock), q + 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-white disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              size="lg"
              disabled={activeStock <= 0}
              onClick={handleAddToCart}
              className="flex-1"
            >
              <ShoppingCart className="h-4 w-4" />
              {activeStock > 0 ? "Add to Cart" : "Out of Stock"}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => toggleWishlist(product._id)}
              aria-label={
                wishlisted ? "Remove from wishlist" : "Add to wishlist"
              }
            >
              <Heart
                className={cn(
                  "h-5 w-5",
                  wishlisted ? "fill-rose-600 text-rose-600" : "text-slate-600"
                )}
              />
            </Button>
          </div>

          {/* Delivery & Policy Highlights */}
          <div className="mt-7 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Truck className="h-4 w-4 text-indigo-600 shrink-0" />
              Cash on Delivery
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <RotateCcw className="h-4 w-4 text-emerald-600 shrink-0" />
              7-Day Easy Returns
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <ShieldCheck className="h-4 w-4 text-amber-600 shrink-0" />
              Verified Quality
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
