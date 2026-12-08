import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-response";
import { getAdminOrders, getUserOrders } from "@/lib/services/order.service";
import type { OrderStatus } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 10);

    if (user.role === "ADMIN" && searchParams.get("scope") === "admin") {
      const statusParam = searchParams.get("status") as OrderStatus | "ALL" | null;
      const result = await getAdminOrders({
        q: searchParams.get("q") ?? undefined,
        status: statusParam ?? "ALL",
        page,
        limit,
      });
      return NextResponse.json(result, { status: 200 });
    }

    const result = await getUserOrders(user.id, page, limit);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
