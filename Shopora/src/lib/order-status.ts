import type { OrderStatus } from "@/types";

export const ORDER_STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

/**
 * Single source of truth for allowed order status transitions.
 */
export const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "REJECTED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: ["RETURNED", "RETURN_REJECTED"],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const STATUSES_REQUIRING_REASON: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const STOCK_RESTORING_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
] as const;

export const ADMIN_ONLY_TARGET_STATUSES: readonly OrderStatus[] = [
  "CONFIRMED",
  "REJECTED",
  "SHIPPED",
  "DELIVERED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const RETURN_WINDOW_DAYS = 7;

export function canTransitionOrderStatus(
  fromStatus: OrderStatus,
  toStatus: OrderStatus
): boolean {
  const allowed = ALLOWED_STATUS_TRANSITIONS[fromStatus] ?? [];
  return allowed.includes(toStatus);
}

export function requiresReasonForStatus(status: OrderStatus): boolean {
  return STATUSES_REQUIRING_REASON.includes(status);
}

export function shouldRestoreStockForStatus(status: OrderStatus): boolean {
  return STOCK_RESTORING_STATUSES.includes(status);
}

export function isWithinReturnWindow(
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) return false;
  const deliveredDate =
    typeof deliveredAt === "string" ? new Date(deliveredAt) : deliveredAt;
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = now.getTime() - deliveredDate.getTime();
  const maxMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs <= maxMs;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; description: string }
> = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Order placed and waiting for store confirmation.",
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Order has been confirmed and is being packed.",
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    description: "Package is on the way to your delivery address.",
  },
  DELIVERED: {
    label: "Delivered",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Order was delivered successfully.",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    description: "Order was cancelled before dispatch.",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    description: "Order could not be fulfilled by the store.",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
    description: "Customer requested a return within the 7-day window.",
  },
  RETURNED: {
    label: "Returned",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
    description: "Return approved and items received back.",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
    description: "Return request was declined after review.",
  },
};
