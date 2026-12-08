import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { slugify } from "@/lib/utils";
import Product, { type IProduct } from "@/models/Product";
import Order from "@/models/Order";
import type { PaginationMeta, ProductDTO, ProductVariant } from "@/types";
import type { ProductValidatedInput } from "@/lib/validations/product";

export function serializeProduct(doc: IProduct | Record<string, unknown>): ProductDTO {
  const obj = doc as Record<string, unknown>;
  const variantsRaw = (obj.variants as ProductVariant[] | undefined) ?? [];

  return {
    _id: String(obj._id),
    name: String(obj.name),
    slug: String(obj.slug),
    description: String(obj.description),
    price: Number(obj.price),
    compareAtPrice:
      obj.compareAtPrice !== undefined && obj.compareAtPrice !== null
        ? Number(obj.compareAtPrice)
        : undefined,
    category: String(obj.category),
    subcategory: obj.subcategory ? String(obj.subcategory) : undefined,
    brand: String(obj.brand),
    images: Array.isArray(obj.images) ? obj.images.map(String) : [],
    variants: variantsRaw.map((v) => ({
      name: String(v.name),
      value: String(v.value),
      price: v.price !== undefined && v.price !== null ? Number(v.price) : undefined,
      stock: Number(v.stock ?? 0),
      sku: v.sku ? String(v.sku) : undefined,
    })),
    stock: Number(obj.stock ?? 0),
    isFeatured: Boolean(obj.isFeatured),
    isActive: Boolean(obj.isActive),
    averageRating: Number(obj.averageRating ?? 0),
    numReviews: Number(obj.numReviews ?? 0),
    createdAt:
      obj.createdAt instanceof Date
        ? obj.createdAt.toISOString()
        : String(obj.createdAt ?? new Date().toISOString()),
    updatedAt:
      obj.updatedAt instanceof Date
        ? obj.updatedAt.toISOString()
        : String(obj.updatedAt ?? new Date().toISOString()),
  };
}

export interface ProductQueryParams {
  q?: string;
  category?: string;
  subcategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "rating";
  featured?: boolean;
  includeInactive?: boolean;
  statusFilter?: "all" | "active" | "inactive" | "low_stock" | "out_of_stock";
  page?: number;
  limit?: number;
}

export async function getProducts(params: ProductQueryParams = {}): Promise<{
  products: ProductDTO[];
  pagination: PaginationMeta;
}> {
  await connectDB();

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(params.limit) || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (!params.includeInactive) {
    filter.isActive = true;
  } else if (params.statusFilter === "active") {
    filter.isActive = true;
  } else if (params.statusFilter === "inactive") {
    filter.isActive = false;
  } else if (params.statusFilter === "low_stock") {
    filter.stock = { $gt: 0, $lte: 5 };
  } else if (params.statusFilter === "out_of_stock") {
    filter.stock = { $lte: 0 };
  }

  if (params.featured) {
    filter.isFeatured = true;
  }

  if (params.category) {
    filter.category = new RegExp(`^${escapeRegex(params.category)}$`, "i");
  }

  if (params.subcategory) {
    filter.subcategory = new RegExp(`^${escapeRegex(params.subcategory)}$`, "i");
  }

  if (params.brand) {
    filter.brand = new RegExp(`^${escapeRegex(params.brand)}$`, "i");
  }

  if (
    (params.minPrice !== undefined && !Number.isNaN(params.minPrice)) ||
    (params.maxPrice !== undefined && !Number.isNaN(params.maxPrice))
  ) {
    const priceFilter: Record<string, number> = {};
    if (params.minPrice !== undefined && !Number.isNaN(params.minPrice)) {
      priceFilter.$gte = params.minPrice;
    }
    if (params.maxPrice !== undefined && !Number.isNaN(params.maxPrice)) {
      priceFilter.$lte = params.maxPrice;
    }
    filter.price = priceFilter;
  }

  if (params.q && params.q.trim()) {
    const qRegex = new RegExp(escapeRegex(params.q.trim()), "i");
    filter.$or = [
      { name: qRegex },
      { brand: qRegex },
      { category: qRegex },
      { subcategory: qRegex },
      { description: qRegex },
    ];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };
  if (params.sort === "price_asc") {
    sortObj = { price: 1, createdAt: -1, _id: -1 };
  } else if (params.sort === "price_desc") {
    sortObj = { price: -1, createdAt: -1, _id: -1 };
  } else if (params.sort === "rating") {
    sortObj = { averageRating: -1, numReviews: -1, createdAt: -1, _id: -1 };
  }

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>)),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getProductByIdOrSlug(
  idOrSlug: string,
  options: { includeInactive?: boolean } = {}
): Promise<ProductDTO | null> {
  await connectDB();

  const query: Record<string, unknown> = mongoose.isValidObjectId(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug.toLowerCase() };

  if (!options.includeInactive) {
    query.isActive = true;
  }

  const doc = await Product.findOne(query).lean();
  if (!doc) return null;
  return serializeProduct(doc as unknown as Record<string, unknown>);
}

export async function getRelatedProducts(
  product: Pick<ProductDTO, "_id" | "category">,
  limit = 4
): Promise<ProductDTO[]> {
  await connectDB();

  const docs = await Product.find({
    _id: { $ne: new mongoose.Types.ObjectId(product._id) },
    category: product.category,
    isActive: true,
  })
    .sort({ isFeatured: -1, averageRating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>));
}

export interface CategorySummary {
  name: string;
  slug: string;
  productCount: number;
  image: string;
  subcategories: string[];
  brands: string[];
}

export async function getCategoriesWithStats(): Promise<CategorySummary[]> {
  await connectDB();

  const rows = await Product.aggregate([
    { $match: { isActive: true } },
    { $sort: { isFeatured: -1, createdAt: -1 } },
    {
      $group: {
        _id: "$category",
        productCount: { $sum: 1 },
        image: { $first: { $arrayElemAt: ["$images", 0] } },
        subcategories: { $addToSet: "$subcategory" },
        brands: { $addToSet: "$brand" },
      },
    },
    { $sort: { productCount: -1, _id: 1 } },
  ]);

  return rows.map((row) => ({
    name: String(row._id),
    slug: slugify(String(row._id)),
    productCount: Number(row.productCount),
    image: String(row.image || ""),
    subcategories: ((row.subcategories as (string | null)[]) ?? [])
      .filter((s): s is string => Boolean(s && s.trim()))
      .sort(),
    brands: ((row.brands as (string | null)[]) ?? [])
      .filter((b): b is string => Boolean(b && b.trim()))
      .sort(),
  }));
}

export async function getCategoryBySlug(slug: string): Promise<CategorySummary | null> {
  const categories = await getCategoriesWithStats();
  const normalized = slug.toLowerCase();
  return (
    categories.find(
      (c) => c.slug === normalized || c.name.toLowerCase() === normalized
    ) ?? null
  );
}

export async function getFilterOptions(category?: string): Promise<{
  categories: string[];
  subcategories: string[];
  brands: string[];
}> {
  await connectDB();

  const matchActive: Record<string, unknown> = { isActive: true };
  const matchCat: Record<string, unknown> = { isActive: true };
  if (category) {
    matchCat.category = new RegExp(`^${escapeRegex(category)}$`, "i");
  }

  const [categories, subcategories, brands] = await Promise.all([
    Product.distinct("category", matchActive),
    Product.distinct("subcategory", matchCat),
    Product.distinct("brand", matchCat),
  ]);

  return {
    categories: (categories as string[]).filter(Boolean).sort(),
    subcategories: (subcategories as string[]).filter(Boolean).sort(),
    brands: (brands as string[]).filter(Boolean).sort(),
  };
}

async function generateUniqueSlug(name: string, excludeId?: string): Promise<string> {
  const baseSlug = slugify(name) || "product";
  let candidate = baseSlug;
  let counter = 1;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId && mongoose.isValidObjectId(excludeId)) {
      query._id = { $ne: new mongoose.Types.ObjectId(excludeId) };
    }
    const exists = await Product.exists(query);
    if (!exists) return candidate;
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }
}

export async function createProduct(
  input: ProductValidatedInput
): Promise<ProductDTO> {
  await connectDB();

  const slugSource = input.slug?.trim() || input.name;
  const slug = await generateUniqueSlug(slugSource);

  const created = await Product.create({
    ...input,
    slug,
  });

  return serializeProduct(created);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductValidatedInput>
): Promise<ProductDTO | null> {
  await connectDB();
  if (!mongoose.isValidObjectId(id)) return null;

  const updateData: Record<string, unknown> = { ...input };
  if (input.slug && input.slug.trim()) {
    updateData.slug = await generateUniqueSlug(input.slug, id);
  } else {
    delete updateData.slug;
  }

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) return null;
  return serializeProduct(updated as unknown as Record<string, unknown>);
}

export async function deleteOrDeactivateProduct(
  id: string,
  forceDeactivate = false
): Promise<{ action: "deleted" | "deactivated"; product: ProductDTO | null }> {
  await connectDB();
  if (!mongoose.isValidObjectId(id)) {
    return { action: "deleted", product: null };
  }

  const hasOrders = await Order.exists({ "items.productId": id });

  if (forceDeactivate || hasOrders) {
    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { new: true }
    ).lean();
    return {
      action: "deactivated",
      product: updated
        ? serializeProduct(updated as unknown as Record<string, unknown>)
        : null,
    };
  }

  const deleted = await Product.findByIdAndDelete(id).lean();
  return {
    action: "deleted",
    product: deleted
      ? serializeProduct(deleted as unknown as Record<string, unknown>)
      : null,
  };
}

export async function getFeaturedProductSlugs(limit = 24): Promise<string[]> {
  try {
    await connectDB();
    const docs = await Product.find({ isActive: true })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(limit)
      .select("slug")
      .lean();
    return docs.map((d) => String(d.slug));
  } catch {
    return [];
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
