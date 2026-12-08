"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, XCircle } from "lucide-react";
import {
  cancelOrderAction,
  requestReturnAction,
} from "@/actions/order.actions";
import { Button } from "@/components/ui/Button";
import { toast } from "@/lib/stores/toast-store";
import type { OrderStatus } from "@/types";

interface OrderActionsClientProps {
  orderId: string;
  status: OrderStatus;
  canReturn: boolean;
}

export function OrderActionsClient({
  orderId,
  status,
  canReturn,
}: OrderActionsClientProps) {
  const router = useRouter();
  const [activeAction, setActiveAction] = useState<
    "cancel" | "return" | null
  >(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canCancel = status === "PENDING" || status === "CONFIRMED";

  if (!canCancel && !canReturn) {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) {
      toast("Please provide a reason (minimum 5 characters)", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res =
        activeAction === "cancel"
          ? await cancelOrderAction(orderId, reason)
          : await requestReturnAction(orderId, reason);

      if (!res.success) {
        toast(res.error ?? "Action failed", "error");
        return;
      }

      toast(
        activeAction === "cancel"
          ? "Order cancelled"
          : "Return request submitted",
        "success"
      );
      setActiveAction(null);
      setReason("");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <h3 className="text-sm font-bold text-slate-900">Order Actions</h3>
      <p className="mt-1 text-xs text-slate-500">
        {canCancel
          ? "You can cancel this order before it is shipped."
          : "You can request a return within 7 days of delivery."}
      </p>

      {!activeAction ? (
        <div className="mt-4 flex flex-wrap gap-3">
          {canCancel && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setActiveAction("cancel")}
            >
              <XCircle className="h-4 w-4" />
              Cancel Order
            </Button>
          )}
          {canReturn && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveAction("return")}
            >
              <RotateCcw className="h-4 w-4" />
              Request Return
            </Button>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label
            htmlFor="order-action-reason"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            {activeAction === "cancel"
              ? "Reason for Cancellation"
              : "Reason for Return Request"}
          </label>
          <textarea
            id="order-action-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              activeAction === "cancel"
                ? "E.g., Ordered by mistake or changing delivery address..."
                : "E.g., Product size mismatch or item arrived damaged..."
            }
            className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <div className="flex items-center gap-2.5">
            <Button
              type="submit"
              size="sm"
              variant={activeAction === "cancel" ? "danger" : "primary"}
              isLoading={submitting}
            >
              {activeAction === "cancel"
                ? "Confirm Cancellation"
                : "Submit Return Request"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setActiveAction(null);
                setReason("");
              }}
            >
              Back
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
