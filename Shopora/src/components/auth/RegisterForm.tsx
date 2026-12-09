"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldPlus,
  User as UserIcon,
  UserPlus,
} from "lucide-react";
import { clearSessionSyncFlag } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/lib/stores/cart-store";
import { toast } from "@/lib/stores/toast-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import {
  registerFormSchema,
  type RegisterFormInput,
} from "@/lib/validations/auth";

interface RegisterFormProps {
  portal?: "user" | "admin";
  embedded?: boolean;
  onSwitchToLogin?: () => void;
}

export function RegisterForm({
  portal = "user",
  embedded = false,
  onSwitchToLogin,
}: RegisterFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { update: updateSession } = useSession();
  const isAdminPortal = portal === "admin";
  const rawCallback = searchParams.get("callbackUrl");
  const callbackUrl = isAdminPortal
    ? "/admin"
    : rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//")
    ? rawCallback
    : "/";

  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: RegisterFormInput) => {
    setServerError(null);

    const normalizedEmail = data.email.trim().toLowerCase();
    let regData: { success?: boolean; error?: string } = {};

    try {
      const regRes = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name.trim(),
          email: normalizedEmail,
          password: data.password,
          portal,
        }),
      });
      regData = (await regRes.json()) as { success?: boolean; error?: string };

      if (!regRes.ok || !regData.success) {
        setServerError(regData.error ?? "Unable to create account");
        return;
      }
    } catch {
      setServerError("Network error while creating account. Please try again.");
      return;
    }

    clearSessionSyncFlag();
    if (isAdminPortal) {
      useCartStore.getState().clearCart();
      useWishlistStore.getState().clearWishlist();
    }

    const signInRes = await signIn("credentials", {
      email: normalizedEmail,
      password: data.password,
      portal,
      redirect: false,
    });

    if (!signInRes || signInRes.error) {
      toast(
        "Account created!",
        "success",
        "Your account is ready. Please sign in to continue."
      );
      if (onSwitchToLogin) {
        onSwitchToLogin();
      } else {
        router.push(isAdminPortal ? "/admin/login" : "/login");
      }
      return;
    }

    await updateSession();
    toast(
      isAdminPortal ? "Admin account created!" : "Account created!",
      "success",
      isAdminPortal ? "Welcome to Shopora Admin Console." : "Welcome to Shopora."
    );
    window.location.assign(callbackUrl);
  };

  const formContent = (
    <>
      {serverError && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-3 space-y-2.5">
        <div>
          <label
            htmlFor={`${portal}-register-name`}
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600"
          >
            Full Name
          </label>
          <div className="relative mt-1">
            <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id={`${portal}-register-name`}
              type="text"
              autoComplete="name"
              {...register("name")}
              placeholder={isAdminPortal ? "Admin Name" : "Aarav Sharma"}
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          {errors.name && (
            <p className="mt-0.5 text-xs text-rose-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${portal}-register-email`}
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600"
          >
            Email Address
          </label>
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id={`${portal}-register-email`}
              type="email"
              autoComplete="email"
              {...register("email")}
              placeholder={
                isAdminPortal ? "admin@shopora.com" : "you@example.com"
              }
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          {errors.email && (
            <p className="mt-0.5 text-xs text-rose-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${portal}-register-password`}
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600"
          >
            Password
          </label>
          <div className="relative mt-1">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id={`${portal}-register-password`}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              {...register("password")}
              placeholder="Minimum 6 characters"
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-0.5 text-xs text-rose-600">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${portal}-register-confirm`}
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600"
          >
            Confirm Password
          </label>
          <div className="relative mt-1">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id={`${portal}-register-confirm`}
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              {...register("confirmPassword")}
              placeholder="Re-enter password"
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              aria-label={
                showConfirm ? "Hide confirm password" : "Show confirm password"
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showConfirm ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-0.5 text-xs text-rose-600">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          className="mt-1 w-full"
        >
          {isAdminPortal ? (
            <>
              <ShieldPlus className="h-4 w-4" />
              Create Admin Account
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Create Customer Account
            </>
          )}
        </Button>
      </form>
    </>
  );

  if (embedded) {
    return (
      <div>
        {formContent}
        {onSwitchToLogin && (
          <p className="mt-3.5 border-t border-slate-100 pt-3 text-center text-xs text-slate-600">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Sign in here
            </button>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="text-center">
        <h1 className="text-xl font-bold text-slate-900">
          {isAdminPortal ? "Create Admin Account" : "Create Account"}
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {isAdminPortal
            ? "Create a Shopora administrator account"
            : "Join Shopora for faster checkout and order tracking"}
        </p>
      </div>
      {formContent}
      <p className="mt-4 text-center text-xs text-slate-600">
        Already have an account?{" "}
        <Link
          href={isAdminPortal ? "/admin/login" : "/login"}
          className="font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
