"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { AppError, requireAdmin } from "@/lib/auth-helpers";
import { connectDB } from "@/lib/mongodb";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import User from "@/models/User";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function registerUserAction(
  input: RegisterInput
): Promise<ActionResult<{ email: string }>> {
  try {
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid registration details",
      };
    }

    await connectDB();

    const email = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return {
        success: false,
        error: "An account with this email already exists",
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    await User.create({
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role: "USER",
      provider: "credentials",
    });

    return {
      success: true,
      data: { email },
    };
  } catch (error) {
    console.error("registerUserAction error:", error);
    return {
      success: false,
      error: "Unable to create account right now. Please try again.",
    };
  }
}

export async function registerAdminAction(
  input: RegisterInput
): Promise<ActionResult<{ email: string }>> {
  try {
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ?? "Invalid admin registration details",
      };
    }

    await connectDB();

    const email = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return {
        success: false,
        error: "An account with this email already exists",
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    await User.create({
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role: "ADMIN",
      provider: "credentials",
    });

    revalidatePath("/admin/accounts");
    return {
      success: true,
      data: { email },
    };
  } catch (error) {
    console.error("registerAdminAction error:", error);
    return {
      success: false,
      error: "Unable to create admin account right now. Please try again.",
    };
  }
}

export async function createAdminByAdminAction(
  input: RegisterInput
): Promise<ActionResult<{ id: string; name: string; email: string }>> {
  try {
    await requireAdmin();
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid account details",
      };
    }

    await connectDB();

    const email = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return {
        success: false,
        error: "An account with this email already exists",
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    const created = await User.create({
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role: "ADMIN",
      provider: "credentials",
    });

    revalidatePath("/admin/accounts");
    return {
      success: true,
      data: {
        id: created._id.toString(),
        name: created.name,
        email: created.email,
      },
    };
  } catch (error) {
    const message =
      error instanceof AppError
        ? error.message
        : "Unable to create admin account.";
    return { success: false, error: message };
  }
}
