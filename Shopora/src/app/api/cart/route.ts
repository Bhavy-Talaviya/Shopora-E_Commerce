import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-response";
import {
  getServerCart,
  syncCartWithDatabase,
} from "@/lib/services/cart.service";

const cartSyncSchema = z.object({
  mode: z.enum(["merge", "replace"]).default("replace"),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variant: z.string().optional(),
        quantity: z.number().int().min(1),
      })
    )
    .default([]),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const items = await getServerCart(user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    const parsed = cartSyncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid cart payload" },
        { status: 400 }
      );
    }

    const items = await syncCartWithDatabase(
      user.id,
      parsed.data.items,
      parsed.data.mode
    );

    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
