import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import { ProductReviewsSection } from "@/components/store/ProductReviewsSection";
import {
  getFeaturedProductSlugs,
  getProductByIdOrSlug,
  getRelatedProducts,
} from "@/lib/services/product.service";
import { getProductReviews } from "@/lib/services/review.service";
import { slugify } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getFeaturedProductSlugs(24);
  return slugs.map((slug) => ({ slug }));
}

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductByIdOrSlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  return {
    title: product.name,
    description: product.description.slice(0, 155),
  };
}

export default async function ProductDetailsPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductByIdOrSlug(slug);

  if (!product) {
    notFound();
  }

  const [{ reviews }, relatedProducts] = await Promise.all([
    getProductReviews(product._id),
    getRelatedProducts(product, 4),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
      >
        <Link href="/" className="hover:text-indigo-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-indigo-600">
          Products
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/categories/${slugify(product.category)}`}
          className="hover:text-indigo-600"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-semibold text-slate-900">
          {product.name}
        </span>
      </nav>

      <ProductDetailClient product={product} />

      <ProductReviewsSection
        productId={product._id}
        productSlug={product.slug}
        initialReviews={reviews}
      />

      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-bold text-slate-900">
            Related Products
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
