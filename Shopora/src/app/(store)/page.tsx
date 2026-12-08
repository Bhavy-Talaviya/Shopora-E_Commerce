import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Tag, TrendingUp } from "lucide-react";
import {
  HeroShowcaseCarousel,
  type HeroSlide,
} from "@/components/store/HeroShowcaseCarousel";
import { ProductCard } from "@/components/store/ProductCard";
import {
  getCategoriesWithStats,
  getProducts,
} from "@/lib/services/product.service";

export const revalidate = 60;

const FALLBACK_HERO_SLIDES: HeroSlide[] = [
  {
    id: "chronofit-smartwatch",
    badge: "Best Seller • Electronics",
    title: "ChronoFit Smartwatch Series 5",
    price: 5499,
    href: "/products/chronofit-smartwatch-series-5",
    image:
      "https://images.unsplash.com/photo-1766338055584-5ffe426a7e57?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "stridex-sneakers",
    badge: "Trending • Fashion",
    title: "StrideX Cloud Runner Sneakers",
    price: 3499,
    href: "/products/stridex-cloud-runner-sneakers",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "brewcraft-coffee",
    badge: "Featured • Home & Living",
    title: "BrewCraft Pour-Over Coffee Set",
    price: 2999,
    href: "/products/brewcraft-pour-over-coffee-set",
    image:
      "https://images.unsplash.com/photo-1762803841292-4bd571730968?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ironcore-dumbbells",
    badge: "Top Pick • Sports & Fitness",
    title: "IronCore Hex Dumbbell Pair 10kg",
    price: 2699,
    href: "/products/ironcore-hex-dumbbell-pair-10kg",
    image:
      "https://images.unsplash.com/photo-1672344048213-76b6e77304bd?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "botanicaglow-serum",
    badge: "Glow Pick • Beauty",
    title: "BotanicaGlow Vitamin C Radiance Serum",
    price: 899,
    href: "/products/botanicaglow-vitamin-c-radiance-serum",
    image:
      "https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "thinkcraft-book",
    badge: "Curated • Books & Stationery",
    title: "ThinkCraft Principles of Design Book",
    price: 1199,
    href: "/products/thinkcraft-principles-of-design-book",
    image:
      "https://images.unsplash.com/photo-1695131020187-d3dcdab5016b?auto=format&fit=crop&w=900&q=80",
  },
];

export default async function HomePage() {
  const [featuredResult, newArrivalsResult, categories] = await Promise.all([
    getProducts({ featured: true, limit: 24 }),
    getProducts({ sort: "newest", limit: 8 }),
    getCategoriesWithStats(),
  ]);

  const seenCats = new Set<string>();
  const dynamicSlides: HeroSlide[] = [];
  for (const prod of featuredResult.products) {
    const primaryImg = prod.images[0];
    if (!primaryImg || primaryImg.includes("1505740420928")) continue;
    if (seenCats.has(prod.category)) continue;
    seenCats.add(prod.category);
    dynamicSlides.push({
      id: prod._id,
      badge: `Best Seller • ${prod.category}`,
      title: prod.name,
      price: prod.price,
      href: `/products/${prod.slug}`,
      image: primaryImg,
    });
    if (dynamicSlides.length >= 6) break;
  }

  const heroSlides =
    dynamicSlides.length >= 3 ? dynamicSlides : FALLBACK_HERO_SLIDES;
  const featuredProducts = featuredResult.products.slice(0, 4);

  return (
    <div className="pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              Season Collection 2026
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Elevate Your Everyday Essentials
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Discover curated tech gear, minimalist wardrobe staples, and
              modern home accents—backed by Cash on Delivery and hassle-free
              7-day returns.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/products"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-950/50 transition-colors hover:bg-indigo-500"
              >
                Shop All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex h-12 items-center rounded-xl border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                Browse Categories
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 sm:max-w-md">
              <div>
                <p className="text-2xl font-bold text-white">100%</p>
                <p className="text-xs text-slate-300">Cash on Delivery</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">7 Days</p>
                <p className="text-xs text-slate-300">Easy Returns</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">₹999+</p>
                <p className="text-xs text-slate-300">Free Shipping</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroShowcaseCarousel slides={heroSlides} />
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              <Tag className="h-3.5 w-3.5" />
              Collections
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Popular Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            All categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
                {cat.image && (
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 200px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
              </div>
              <h3 className="mt-3 truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                {cat.name}
              </h3>
              <p className="text-xs text-slate-500">
                {cat.productCount}{" "}
                {cat.productCount === 1 ? "product" : "products"}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              <Sparkles className="h-3.5 w-3.5" />
              Handpicked
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Featured Products
            </h2>
          </div>
          <Link
            href="/products?featured=true"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              <TrendingUp className="h-3.5 w-3.5" />
              Freshly Added
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Explore catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivalsResult.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
