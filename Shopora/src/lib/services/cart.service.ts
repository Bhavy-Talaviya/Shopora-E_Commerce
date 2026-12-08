import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product, { type IProduct } from "@/models/Product";
import type { CartItemClient } from "@/types";

export interface RawCartSyncItem {
  productId: string;
  variant?: string;
  quantity: number;
}

function resolveProductVariantDetails(product: IProduct, variantLabel?: string) {
  if (!variantLabel || !product.variants?.length) {
    return {
      price: product.price,
      stock: product.stock,
      variant: undefined as string | undefined,
    };
  }

  const normalized = variantLabel.trim();
  const matched = product.variants.find(
    (v) =>
      v.value === normalized ||
      `${v.name}: ${v.value}` === normalized
  );

  if (!matched) {
    return {
      price: product.price,
      stock: 0,
      variant: normalized,
    };
  }

  return {
    price: matched.price ?? product.price,
    stock: matched.stock,
    variant: matched.value,
  };
}

export async function getServerCart(userId: string): Promise<CartItemClient[]> {
  if (!mongoose.isValidObjectId(userId)) return [];
  await connectDB();

  const cart = await Cart.findOne({ userId }).lean();
  if (!cart || !cart.items.length) return [];

  const productIds = cart.items.map((item) => item.productId);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map<string, IProduct>();
  for (const prod of products) {
    productMap.set(prod._id.toString(), prod as unknown as IProduct);
  }

  const sanitizedClientItems: CartItemClient[] = [];
  const sanitizedDbItems: { productId: mongoose.Types.ObjectId; variant?: string; quantity: number }[] = [];
  let needsDbUpdate = false;

  for (const item of cart.items) {
    const prod = productMap.get(item.productId.toString());
    if (!prod) {
      needsDbUpdate = true;
      continue;
    }

    const details = resolveProductVariantDetails(prod, item.variant);
    if (details.stock <= 0) {
      needsDbUpdate = true;
      continue;
    }

    const cappedQty = Math.min(Math.max(1, item.quantity), details.stock);
    if (cappedQty !== item.quantity) {
      needsDbUpdate = true;
    }

    sanitizedClientItems.push({
      productId: prod._id.toString(),
      name: prod.name,
      slug: prod.slug,
      image: prod.images[0] ?? "",
      price: details.price,
      variant: details.variant,
      quantity: cappedQty,
      stock: details.stock,
    });

    sanitizedDbItems.push({
      productId: prod._id,
      variant: details.variant,
      quantity: cappedQty,
    });
  }

  if (needsDbUpdate) {
    await Cart.findOneAndUpdate(
      { userId },
      { $set: { items: sanitizedDbItems } },
      { upsert: true }
    );
  }

  return sanitizedClientItems;
}

export async function syncCartWithDatabase(
  userId: string,
  incomingItems: RawCartSyncItem[],
  mode: "merge" | "replace" = "replace"
): Promise<CartItemClient[]> {
  if (!mongoose.isValidObjectId(userId)) return [];
  await connectDB();

  const combinedMap = new Map<
    string,
    { productId: string; variant?: string; quantity: number }
  >();

  if (mode === "merge") {
    const existingCart = await Cart.findOne({ userId }).lean();
    if (existingCart) {
      for (const item of existingCart.items) {
        const pid = item.productId.toString();
        const variant = item.variant?.trim() || undefined;
        const key = `${pid}::${variant ?? ""}`;
        const prev = combinedMap.get(key);
        combinedMap.set(key, {
          productId: pid,
          variant,
          quantity: (prev?.quantity ?? 0) + Math.max(1, item.quantity),
        });
      }
    }
  }

  for (const item of incomingItems) {
    if (!mongoose.isValidObjectId(item.productId)) continue;
    const qty = Math.floor(Number(item.quantity));
    if (!Number.isFinite(qty) || qty <= 0) continue;

    const variant = item.variant?.trim() || undefined;
    const key = `${item.productId}::${variant ?? ""}`;
    const prev = combinedMap.get(key);
    combinedMap.set(key, {
      productId: item.productId,
      variant,
      quantity: (prev?.quantity ?? 0) + qty,
    });
  }

  const uniqueProductIds = Array.from(
    new Set(Array.from(combinedMap.values()).map((i) => i.productId))
  );

  const products = uniqueProductIds.length
    ? await Product.find({
        _id: { $in: uniqueProductIds },
        isActive: true,
      }).lean()
    : [];

  const productMap = new Map<string, IProduct>();
  for (const prod of products) {
    productMap.set(prod._id.toString(), prod as unknown as IProduct);
  }

  const finalClientItems: CartItemClient[] = [];
  const finalDbItems: {
    productId: mongoose.Types.ObjectId;
    variant?: string;
    quantity: number;
  }[] = [];

  for (const entry of combinedMap.values()) {
    const prod = productMap.get(entry.productId);
    if (!prod) continue;

    const details = resolveProductVariantDetails(prod, entry.variant);
    if (details.stock <= 0) continue;

    const cappedQty = Math.min(entry.quantity, details.stock);
    if (cappedQty <= 0) continue;

    finalClientItems.push({
      productId: prod._id.toString(),
      name: prod.name,
      slug: prod.slug,
      image: prod.images[0] ?? "",
      price: details.price,
      variant: details.variant,
      quantity: cappedQty,
      stock: details.stock,
    });

    finalDbItems.push({
      productId: prod._id,
      variant: details.variant,
      quantity: cappedQty,
    });
  }

  await Cart.findOneAndUpdate(
    { userId },
    { $set: { items: finalDbItems } },
    { upsert: true, new: true }
  );

  return finalClientItems;
}
