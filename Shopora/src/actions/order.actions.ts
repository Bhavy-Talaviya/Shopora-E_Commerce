"use server";

import { revalidatePath } from "next/cache";
import { AppError, requireAdmin, requireAuth } from "@/lib/auth-helpers";
import {
  placeOrder,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { shippingAddressSchema, type ShippingAddressInput } from "@/lib/validations/checkout";
import { orderStatusUpdateSchema } from "@/lib/validations/order";
import type { OrderDTO, OrderStatus } from "@/types";
import type { ActionResult } from "./auth.actions";

function revalidateOrderPaths(orderId?: string) {
  revalidatePath("/orders");
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/products");
  if (orderId) {
    revalidatePath(`/orders/${orderId}`);
    revalidatePath(`/admin/orders/${orderId}`);
  }
}

export async function placeOrderAction(
  input: ShippingAddressInput
): Promise<ActionResult<OrderDTO>> {
  try {
    const user = await requireAuth();
    const parsed = shippingAddressSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid shipping details",
      };
    }

    const order = await placeOrder(user.id, user.email, parsed.data);
    revalidateOrderPaths(order._id);
    revalidatePath("/");

    return { success: true, data: order };
  } catch (error) {
    const message =
      error instanceof AppError
        ? error.message
        : "Unable to place order. Please try again.";
    return { success: false, error: message };
  }
}

export async function cancelOrderAction(
  orderId: string,
  reason: string
): Promise<ActionResult<OrderDTO>> {
  try {
    const user = await requireAuth();
    const parsed = orderStatusUpdateSchema.safeParse({
      status: "CANCELLED",
      reason,
    });
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Cancellation reason is required",
      };
    }

    const updated = await transitionOrderStatus({
      orderId,
      nextStatus: "CANCELLED",
      actorId: user.id,
      actorRole: "USER",
      reason: parsed.data.reason,
    });

    revalidateOrderPaths(orderId);
    revalidatePath("/");

    return { success: true, data: updated };
  } catch (error) {
    const message =
      error instanceof AppError ? error.message : "Failed to cancel order";
    return { success: false, error: message };
  }
}

export async function requestReturnAction(
  orderId: string,
  reason: string
): Promise<ActionResult<OrderDTO>> {
  try {
    const user = await requireAuth();
    const parsed = orderStatusUpdateSchema.safeParse({
      status: "RETURN_REQUESTED",
      reason,
    });
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Return reason is required",
      };
    }

    const updated = await transitionOrderStatus({
      orderId,
      nextStatus: "RETURN_REQUESTED",
      actorId: user.id,
      actorRole: "USER",
      reason: parsed.data.reason,
    });

    revalidateOrderPaths(orderId);

    return { success: true, data: updated };
  } catch (error) {
    const message =
      error instanceof AppError
        ? error.message
        : "Failed to request return";
    return { success: false, error: message };
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  reason?: string
): Promise<ActionResult<OrderDTO>> {
  try {
    const admin = await requireAdmin();
    const parsed = orderStatusUpdateSchema.safeParse({
      status: nextStatus,
      reason,
    });
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid status update",
      };
    }

    const updated = await transitionOrderStatus({
      orderId,
      nextStatus: parsed.data.status as OrderStatus,
      actorId: admin.id,
      actorRole: "ADMIN",
      reason: parsed.data.reason,
    });

    revalidateOrderPaths(orderId);
    revalidatePath("/");

    return { success: true, data: updated };
  } catch (error) {
    const message =
      error instanceof AppError
        ? error.message
        : "Failed to update order status";
    return { success: false, error: message };
  }
}
