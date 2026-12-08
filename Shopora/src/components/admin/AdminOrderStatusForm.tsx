"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatusAction } from "@/actions/order.actions";
import { Button } from "@/components/ui/Button";
import {
  ALLOWED_STATUS_TRANSITIONS,
  ORDER_STATUS_META,
  requiresReasonForStatus,
} from "@/lib/order-status";
import { toast } from "@/lib/stores/toast-store";
import type { OrderStatus } from "@/types";

export function AdminOrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const allowedNext = ALLOWED_STATUS_TRANSITIONS[currentStatus] ?? [];
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | "">(
    allowedNext[0] ?? ""
  );
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (allowedNext.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
        This order is in a terminal status (
        <span className="font-semibold text-slate-900">{currentStatus}</span>)
        and cannot be transitioned further.
      </div>
    );
  }

  const needsReason =
    selectedStatus !== "" && requiresReasonForStatus(selectedStatus);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStatus) return;

    if (needsReason && reason.trim().length < 5) {
      toast(
        "Reason required",
        "error",
        "Please enter at least 5 characters explaining this decision."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await updateOrderStatusAction(
        orderId,
        selectedStatus,
        reason.trim() || undefined
      );
      if (!res.success) {
        toast(res.error ?? "Failed to update order status", "error");
        return;
      }

      toast(
        "Order status updated",
        "success",
        `Order transitioned to ${selectedStatus}.`
      );
      setReason("");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
    >
      <div>
        <h3 className="text-base font-bold text-slate-900">
          Update Order Status
        </h3>
        <p className="text-xs text-slate-500">
          Only valid transitions from {currentStatus} are permitted.
        </p>
      </div>

      <div>
        <label
          htmlFor="admin-next-status"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Next Status
        </label>
        <select
          id="admin-next-status"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
          className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
        >
          {allowedNext.map((status) => (
            <option key={status} value={status}>
              {ORDER_STATUS_META[status].label} ({status})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="admin-status-reason"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          {needsReason ? "Decision Reason (Required)" : "Note (Optional)"}
        </label>
        <textarea
          id="admin-status-reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={
            needsReason
              ? "Provide a clear reason for cancellation, rejection, or return decision..."
              : "Optional internal note..."
          }
          className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <Button type="submit" isLoading={submitting} className="w-full">
        Apply Transition
      </Button>
    </form>
  );
}
