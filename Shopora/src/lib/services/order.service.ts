import mongoose, { type ClientSession } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { AppError, ForbiddenError } from "@/lib/auth-helpers";
import {
  canTransitionOrderStatus,
  isWithinReturnWindow,
  requiresReasonForStatus,
  shouldRestoreStockForStatus,
} from "@/lib/order-status";
import { calculateShippingFee } from "@/lib/utils";
import Cart from "@/models/Cart";
import Order, { type IOrder } from "@/models/Order";
import Product, { type IProduct } from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import type {
  OrderDTO,
  OrderStatus,
  PaginationMeta,
  ShippingAddress,
  UserRole,
} from "@/types";

export function serializeOrder(doc: IOrder | Record<string, unknown>): OrderDTO {
  const obj = doc as Record<string, unknown>;
  const items = (obj.items as Record<string, unknown>[] | undefined) ?? [];
  const history = (obj.statusHistory as Record<string, unknown>[] | undefined) ?? [];
  const addr = (obj.shippingAddress as ShippingAddress) ?? {
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  };

  return {
    _id: String(obj._id),
    orderNumber: String(obj.orderNumber),
    userId: String(obj.userId),
    customerEmail: String(obj.customerEmail),
    items: items.map((item) => ({
      productId: String(item.productId),
      name: String(item.name),
      slug: String(item.slug),
      image: String(item.image),
      price: Number(item.price),
      variant: item.variant ? String(item.variant) : undefined,
      quantity: Number(item.quantity),
    })),
    shippingAddress: {
      fullName: String(addr.fullName),
      phone: String(addr.phone),
      address: String(addr.address),
      city: String(addr.city),
      state: String(addr.state),
      pincode: String(addr.pincode),
    },
    paymentMethod: "COD",
    subtotal: Number(obj.subtotal),
    shippingFee: Number(obj.shippingFee),
    totalAmount: Number(obj.totalAmount),
    status: obj.status as OrderStatus,
    statusHistory: history.map((entry) => ({
      status: entry.status as OrderStatus,
      changedBy: String(entry.changedBy),
      changedByRole: entry.changedByRole as UserRole,
      reason: entry.reason ? String(entry.reason) : undefined,
      changedAt:
        entry.changedAt instanceof Date
          ? entry.changedAt.toISOString()
          : String(entry.changedAt),
    })),
    cancellationReason: obj.cancellationReason
      ? String(obj.cancellationReason)
      : undefined,
    rejectionReason: obj.rejectionReason ? String(obj.rejectionReason) : undefined,
    returnReason: obj.returnReason ? String(obj.returnReason) : undefined,
    returnDecisionReason: obj.returnDecisionReason
      ? String(obj.returnDecisionReason)
      : undefined,
    stockRestored: Boolean(obj.stockRestored),
    deliveredAt:
      obj.deliveredAt instanceof Date
        ? obj.deliveredAt.toISOString()
        : obj.deliveredAt
        ? String(obj.deliveredAt)
        : undefined,
    createdAt:
      obj.createdAt instanceof Date
        ? obj.createdAt.toISOString()
        : String(obj.createdAt),
    updatedAt:
      obj.updatedAt instanceof Date
        ? obj.updatedAt.toISOString()
        : String(obj.updatedAt),
  };
}

/**
 * Runs a callback inside a MongoDB transaction when supported (Atlas / replica set),
 * and gracefully falls back on standalone MongoDB instances.
 */
async function runWithOptionalTransaction<T>(
  work: (session: ClientSession | null) => Promise<T>
): Promise<T> {
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const code = (error as { code?: number })?.code;
    const isUnsupportedTx =
      code === 20 ||
      message.includes("Transaction numbers are only allowed on a replica set") ||
      message.includes("does not support transactions");

    if (isUnsupportedTx) {
      return await work(null);
    }
    throw error;
  } finally {
    await session.endSession();
  }
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${y}${m}${d}-${rand}`;
}

export async function placeOrder(
  userId: string,
  customerEmail: string,
  shippingAddress: ShippingAddress
): Promise<OrderDTO> {
  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError("Invalid user session", 401);
  }
  await connectDB();

  return runWithOptionalTransaction(async (session) => {
    const sessionOpt = session ? { session } : {};

    const cart = await Cart.findOne({ userId }, null, sessionOpt);
    if (!cart || cart.items.length === 0) {
      throw new AppError("Your cart is empty", 400);
    }

    const orderItems: {
      productId: mongoose.Types.ObjectId;
      name: string;
      slug: string;
      image: string;
      price: number;
      variant?: string;
      quantity: number;
    }[] = [];

    const decrementedItems: {
      productId: mongoose.Types.ObjectId;
      variant?: string;
      quantity: number;
    }[] = [];

    try {
      for (const cartItem of cart.items) {
        const product = await Product.findById(
          cartItem.productId,
          null,
          sessionOpt
        );

        if (!product || !product.isActive) {
          throw new AppError(
            "One or more products in your cart are no longer available",
            400
          );
        }

        let unitPrice = product.price;
        let matchedVariantValue: string | undefined;

        if (cartItem.variant && product.variants.length > 0) {
          const variantObj = product.variants.find(
            (v) =>
              v.value === cartItem.variant ||
              `${v.name}: ${v.value}` === cartItem.variant
          );

          if (!variantObj) {
            throw new AppError(
              `Selected variant "${cartItem.variant}" for ${product.name} is no longer available`,
              400
            );
          }

          if (variantObj.stock < cartItem.quantity || product.stock < cartItem.quantity) {
            throw new AppError(
              `Insufficient stock for ${product.name} (${variantObj.value}). Only ${Math.min(variantObj.stock, product.stock)} left.`,
              400
            );
          }

          unitPrice = variantObj.price ?? product.price;
          matchedVariantValue = variantObj.value;

          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: product._id,
              isActive: true,
              stock: { $gte: cartItem.quantity },
              variants: {
                $elemMatch: {
                  value: variantObj.value,
                  stock: { $gte: cartItem.quantity },
                },
              },
            },
            {
              $inc: {
                stock: -cartItem.quantity,
                "variants.$.stock": -cartItem.quantity,
              },
            },
            { new: true, ...sessionOpt }
          );

          if (!updatedProduct) {
            throw new AppError(
              `Insufficient stock for ${product.name} (${variantObj.value})`,
              409
            );
          }
        } else {
          if (product.stock < cartItem.quantity) {
            throw new AppError(
              `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
              400
            );
          }

          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: product._id,
              isActive: true,
              stock: { $gte: cartItem.quantity },
            },
            {
              $inc: { stock: -cartItem.quantity },
            },
            { new: true, ...sessionOpt }
          );

          if (!updatedProduct) {
            throw new AppError(`Insufficient stock for ${product.name}`, 409);
          }
        }

        decrementedItems.push({
          productId: product._id,
          variant: matchedVariantValue,
          quantity: cartItem.quantity,
        });

        orderItems.push({
          productId: product._id,
          name: product.name,
          slug: product.slug,
          image: product.images[0] ?? "",
          price: unitPrice,
          variant: matchedVariantValue,
          quantity: cartItem.quantity,
        });
      }

      const subtotal = orderItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const shippingFee = calculateShippingFee(subtotal);
      const totalAmount = subtotal + shippingFee;

      const createdDocs = await Order.create(
        [
          {
            orderNumber: generateOrderNumber(),
            userId: new mongoose.Types.ObjectId(userId),
            customerEmail: customerEmail.toLowerCase(),
            items: orderItems,
            shippingAddress,
            paymentMethod: "COD",
            subtotal,
            shippingFee,
            totalAmount,
            status: "PENDING",
            statusHistory: [
              {
                status: "PENDING",
                changedBy: new mongoose.Types.ObjectId(userId),
                changedByRole: "USER",
                reason: "Order placed (Cash on Delivery)",
                changedAt: new Date(),
              },
            ],
            stockRestored: false,
          },
        ],
        sessionOpt
      );

      await Cart.findOneAndUpdate(
        { userId },
        { $set: { items: [] } },
        sessionOpt
      );

      return serializeOrder(createdDocs[0]);
    } catch (error) {
      // Compensate stock if running without MongoDB replica-set transactions
      if (!session && decrementedItems.length > 0) {
        await restoreStockItems(decrementedItems, null);
      }
      throw error;
    }
  });
}

async function restoreStockItems(
  items: { productId: mongoose.Types.ObjectId | string; variant?: string; quantity: number }[],
  session: ClientSession | null
) {
  const sessionOpt = session ? { session } : {};
  for (const item of items) {
    if (item.variant) {
      const updatedWithVariant = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          "variants.value": item.variant,
        },
        {
          $inc: {
            stock: item.quantity,
            "variants.$.stock": item.quantity,
          },
        },
        sessionOpt
      );
      if (!updatedWithVariant) {
        await Product.findByIdAndUpdate(
          item.productId,
          { $inc: { stock: item.quantity } },
          sessionOpt
        );
      }
    } else {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: item.quantity } },
        sessionOpt
      );
    }
  }
}

export async function getUserOrders(
  userId: string,
  page = 1,
  limit = 10
): Promise<{ orders: OrderDTO[]; pagination: PaginationMeta }> {
  await connectDB();
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Order.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Order.countDocuments({ userId }),
  ]);

  return {
    orders: docs.map((d) => serializeOrder(d as unknown as Record<string, unknown>)),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

export async function getOrderByIdForUser(
  orderId: string,
  requesterId: string,
  requesterRole: UserRole
): Promise<OrderDTO | null> {
  if (!mongoose.isValidObjectId(orderId)) return null;
  await connectDB();

  const doc = await Order.findById(orderId).lean();
  if (!doc) return null;

  if (requesterRole !== "ADMIN" && String(doc.userId) !== requesterId) {
    throw new ForbiddenError("You can only view your own orders");
  }

  return serializeOrder(doc as unknown as Record<string, unknown>);
}

export interface AdminOrderQueryParams {
  q?: string;
  status?: OrderStatus | "ALL";
  page?: number;
  limit?: number;
}

export async function getAdminOrders(
  params: AdminOrderQueryParams = {}
): Promise<{ orders: OrderDTO[]; pagination: PaginationMeta }> {
  await connectDB();
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.status = params.status;
  }

  if (params.q && params.q.trim()) {
    const regex = new RegExp(
      params.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [
      { orderNumber: regex },
      { customerEmail: regex },
      { "shippingAddress.fullName": regex },
    ];
  }

  const [docs, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((d) => serializeOrder(d as unknown as Record<string, unknown>)),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export interface TransitionOrderParams {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  reason?: string;
}

export async function transitionOrderStatus({
  orderId,
  nextStatus,
  actorId,
  actorRole,
  reason,
}: TransitionOrderParams): Promise<OrderDTO> {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new AppError("Order not found", 404);
  }
  await connectDB();

  const trimmedReason = reason?.trim() || undefined;
  if (requiresReasonForStatus(nextStatus) && (!trimmedReason || trimmedReason.length < 5)) {
    throw new AppError("A reason of at least 5 characters is required", 400);
  }

  return runWithOptionalTransaction(async (session) => {
    const sessionOpt = session ? { session } : {};
    const existing = await Order.findById(orderId, null, sessionOpt);
    if (!existing) {
      throw new AppError("Order not found", 404);
    }

    // Ownership and role rules
    if (actorRole === "USER") {
      if (existing.userId.toString() !== actorId) {
        throw new ForbiddenError("You do not own this order");
      }
      if (nextStatus !== "CANCELLED" && nextStatus !== "RETURN_REQUESTED") {
        throw new ForbiddenError("Customers cannot set this order status");
      }
      if (
        nextStatus === "RETURN_REQUESTED" &&
        !isWithinReturnWindow(existing.deliveredAt)
      ) {
        throw new AppError(
          "Return window has expired (returns are allowed within 7 days of delivery)",
          400
        );
      }
    }

    if (!canTransitionOrderStatus(existing.status, nextStatus)) {
      throw new AppError(
        `Invalid status transition from ${existing.status} to ${nextStatus}`,
        400
      );
    }

    const setFields: Record<string, unknown> = {
      status: nextStatus,
    };

    if (nextStatus === "DELIVERED") {
      setFields.deliveredAt = new Date();
    } else if (nextStatus === "CANCELLED") {
      setFields.cancellationReason = trimmedReason;
    } else if (nextStatus === "REJECTED") {
      setFields.rejectionReason = trimmedReason;
    } else if (nextStatus === "RETURN_REQUESTED") {
      setFields.returnReason = trimmedReason;
    } else if (nextStatus === "RETURNED" || nextStatus === "RETURN_REJECTED") {
      setFields.returnDecisionReason = trimmedReason;
    }

    // Conditional update prevents race conditions if two actors transition concurrently
    const updatedOrder = await Order.findOneAndUpdate(
      { _id: existing._id, status: existing.status },
      {
        $set: setFields,
        $push: {
          statusHistory: {
            status: nextStatus,
            changedBy: new mongoose.Types.ObjectId(actorId),
            changedByRole: actorRole,
            reason: trimmedReason,
            changedAt: new Date(),
          },
        },
      },
      { new: true, ...sessionOpt }
    );

    if (!updatedOrder) {
      throw new AppError(
        "Order status was updated by another request. Please refresh and try again.",
        409
      );
    }

    // Restore stock atomically once on CANCELLED, REJECTED, or RETURNED
    if (shouldRestoreStockForStatus(nextStatus)) {
      const claimedForRestore = await Order.findOneAndUpdate(
        { _id: updatedOrder._id, stockRestored: false },
        { $set: { stockRestored: true } },
        { new: true, ...sessionOpt }
      );

      if (claimedForRestore) {
        await restoreStockItems(claimedForRestore.items, session);
        updatedOrder.stockRestored = true;
      }
    }

    // Revenue ledger rules: SALE on DELIVERED, REFUND on RETURNED
    if (nextStatus === "DELIVERED") {
      await recordRevenueEntryIdempotent(
        {
          orderId: updatedOrder._id,
          orderNumber: updatedOrder.orderNumber,
          type: "SALE",
          amount: Math.abs(updatedOrder.totalAmount),
        },
        session
      );
    } else if (nextStatus === "RETURNED") {
      await recordRevenueEntryIdempotent(
        {
          orderId: updatedOrder._id,
          orderNumber: updatedOrder.orderNumber,
          type: "REFUND",
          amount: -Math.abs(updatedOrder.totalAmount),
        },
        session
      );
    }

    return serializeOrder(updatedOrder);
  });
}

async function recordRevenueEntryIdempotent(
  entry: {
    orderId: mongoose.Types.ObjectId;
    orderNumber: string;
    type: "SALE" | "REFUND";
    amount: number;
  },
  session: ClientSession | null
) {
  const sessionOpt = session ? { session } : {};
  try {
    await RevenueEntry.updateOne(
      { orderId: entry.orderId, type: entry.type },
      {
        $setOnInsert: {
          orderId: entry.orderId,
          orderNumber: entry.orderNumber,
          type: entry.type,
          amount: entry.amount,
          recordedAt: new Date(),
        },
      },
      { upsert: true, ...sessionOpt }
    );
  } catch (error) {
    const code = (error as { code?: number })?.code;
    if (code !== 11000) {
      throw error;
    }
  }
}

export async function getProductForOrderCheck(productId: string): Promise<IProduct | null> {
  await connectDB();
  return Product.findById(productId).lean() as Promise<IProduct | null>;
}
