import { z } from "zod";
import { ORDER_STATUSES, requiresReasonForStatus } from "@/lib/order-status";

export const orderStatusUpdateSchema = z
  .object({
    status: z.enum(ORDER_STATUSES as [string, ...string[]]),
    reason: z.string().trim().max(500, "Reason is too long").optional(),
  })
  .superRefine((data, ctx) => {
    if (
      requiresReasonForStatus(data.status as (typeof ORDER_STATUSES)[number]) &&
      (!data.reason || data.reason.trim().length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reason"],
        message: "Please provide a reason of at least 5 characters",
      });
    }
  });

export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
