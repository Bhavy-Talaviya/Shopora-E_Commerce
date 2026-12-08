import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireAdmin } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-response";
import { createProduct, getProducts } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactiveParam = searchParams.get("includeInactive") === "true";

    let includeInactive = false;
    if (includeInactiveParam) {
      const user = await getCurrentUser();
      includeInactive = user?.role === "ADMIN";
    }

    const sortParam = searchParams.get("sort");
    const sort =
      sortParam === "price_asc" ||
      sortParam === "price_desc" ||
      sortParam === "rating" ||
      sortParam === "newest"
        ? sortParam
        : "newest";

    const result = await getProducts({
      q: searchParams.get("q") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      subcategory: searchParams.get("subcategory") ?? undefined,
      brand: searchParams.get("brand") ?? undefined,
      minPrice: searchParams.get("minPrice")
        ? Number(searchParams.get("minPrice"))
        : undefined,
      maxPrice: searchParams.get("maxPrice")
        ? Number(searchParams.get("maxPrice"))
        : undefined,
      sort,
      featured: searchParams.get("featured") === "true",
      includeInactive,
      page: Number(searchParams.get("page") || 1),
      limit: Number(searchParams.get("limit") || 12),
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();

    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Validation failed",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const product = await createProduct(parsed.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
