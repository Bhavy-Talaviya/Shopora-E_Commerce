import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { registerSchema } from "@/lib/validations/auth";
import User from "@/models/User";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      portal?: string;
    };

    const parsed = registerSchema.safeParse({
      name: body?.name ?? "",
      email: body?.email ?? "",
      password: body?.password ?? "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsed.error.issues[0]?.message ?? "Invalid registration details",
        },
        { status: 400 }
      );
    }

    const portal = body?.portal === "admin" ? "admin" : "user";
    const role = portal === "admin" ? "ADMIN" : "USER";
    const email = parsed.data.email.toLowerCase();

    await connectDB();

    const existing = await User.findOne({ email }).select("_id").lean();
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "An account with this email already exists",
        },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    const created = await User.create({
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role,
      provider: "credentials",
    });

    if (role === "ADMIN") {
      revalidatePath("/admin/accounts");
    }

    return NextResponse.json(
      {
        success: true,
        user: {
          id: created._id.toString(),
          name: created.name,
          email: created.email,
          role: created.role,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const code = (error as { code?: number })?.code;
    if (code === 11000) {
      return NextResponse.json(
        {
          success: false,
          error: "An account with this email already exists",
        },
        { status: 409 }
      );
    }

    console.error("POST /api/auth/register error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Unable to create account right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
