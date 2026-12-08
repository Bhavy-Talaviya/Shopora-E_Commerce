"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  Lock,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { clearSessionSyncFlag } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/lib/stores/cart-store";
import { toast } from "@/lib/stores/toast-store";
import { useWishlistStore } from "@/lib/stores/wishlist-store";
import { cn } from "@/lib/utils";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

interface LoginFormProps {
  portal?: "user" | "admin";
  embedded?: boolean;
  onSwitchToRegister?: () => void;
  onSwitchRole?: (role: "admin" | "user") => void;
}

export function LoginForm({
  portal = "user",
  embedded = false,
  onSwitchToRegister,
  onSwitchRole,
}: LoginFormProps) {
  const searchParams = useSearchParams();
  const { data: session, status, update: updateSession } = useSession();

  const isAdminPortal = portal === "admin";
  const rawCallback = searchParams.get("callbackUrl");
  const routeError = searchParams.get("error");
  const callbackUrl = isAdminPortal
    ? rawCallback && rawCallback.startsWith("/admin")
      ? rawCallback
      : "/admin"
    : rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//")
    ? rawCallback
    : "/";

  const [serverError, setServerError] = useState<string | null>(null);
  const [showAdminPortalLink, setShowAdminPortalLink] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleSwitchAccount = async () => {
    clearSessionSyncFlag();
    useCartStore.getState().clearCart();
    useWishlistStore.getState().clearWishlist();
    await signOut({ redirect: false });
    await updateSession();
  };

  if (
    isAdminPortal &&
    status === "authenticated" &&
    session?.user?.role !== "ADMIN"
  ) {
    const switchCard = (
      <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-center">
        <ShieldCheck className="mx-auto h-7 w-7 text-amber-600" />
        <h3 className="mt-3 text-base font-bold text-slate-900">
          {routeError === "admin_required"
            ? "Administrator Access Required"
            : "Signed in as Customer"}
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Signed in as{" "}
          <span className="font-semibold text-slate-900">
            {session?.user?.email}
          </span>
          . Sign out to log in with an Admin account, or switch to Create Account to register an Admin.
        </p>
        <Button
          type="button"
          size="sm"
          onClick={handleSwitchAccount}
          className="mt-4 w-full"
        >
          <LogOut className="h-4 w-4" />
          Sign Out &amp; Sign In as Admin
        </Button>
      </div>
    );

    if (embedded) return switchCard;

    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {switchCard}
        <Link
          href="/"
          className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Back to Storefront
        </Link>
      </div>
    );
  }

  const onSubmit = async (data: LoginInput) => {
    setServerError(null);
    setShowAdminPortalLink(false);

    clearSessionSyncFlag();

    const result = await signIn("credentials", {
      email: data.email.trim().toLowerCase(),
      password: data.password,
      portal,
      redirect: false,
    });

    if (!result || result.error) {
      if (result?.code === "admin_required") {
        setServerError(
          "Access denied: This account does not have administrator privileges."
        );
      } else if (result?.code === "use_admin_portal") {
        setServerError(
          "Administrator accounts must sign in using the Admin tab."
        );
        setShowAdminPortalLink(true);
      } else {
        setServerError(
          "Invalid email or password. Please check your credentials."
        );
      }
      return;
    }

    await updateSession();
    toast(
      isAdminPortal ? "Admin session started" : "Welcome back!",
      "success",
      isAdminPortal
        ? "Signed in to Shopora Admin Console."
        : "Signed in successfully."
    );
    window.location.assign(callbackUrl);
  };

  const formContent = (
    <>
      {serverError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 sm:text-sm"
        >
          <p>{serverError}</p>
          {showAdminPortalLink && (
            embedded && onSwitchRole ? (
              <button
                type="button"
                onClick={() => onSwitchRole("admin")}
                className="mt-1.5 inline-block font-semibold text-indigo-600 underline cursor-pointer"
              >
                Switch to Admin Tab &rarr;
              </button>
            ) : (
              <Link
                href="/admin/login"
                className="mt-1.5 inline-block font-semibold text-indigo-600 underline"
              >
                Go to Admin Portal Sign In &rarr;
              </Link>
            )
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-3.5 space-y-3">
        <div>
          <label
            htmlFor={`${portal}-login-email`}
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600"
          >
            {isAdminPortal ? "Admin Email" : "Email Address"}
          </label>
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id={`${portal}-login-email`}
              type="email"
              autoComplete="email"
              {...register("email")}
              placeholder={
                isAdminPortal ? "admin@shopora.com" : "you@example.com"
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${portal}-login-password`}
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600"
          >
            Password
          </label>
          <div className="relative mt-1">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id={`${portal}-login-password`}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              {...register("password")}
              placeholder="Enter your password"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
            <p className="mt-1 text-xs text-rose-600">
              {errors.password.message}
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
          <LogIn className="h-4 w-4" />
          {isAdminPortal ? "Sign In to Admin" : "Sign In"}
        </Button>
      </form>
    </>
  );

  if (embedded) {
    return (
      <div>
        {formContent}
        {onSwitchToRegister && (
          <p className="mt-3.5 border-t border-slate-100 pt-3 text-center text-xs text-slate-600">
            {isAdminPortal ? "Need a new admin account?" : "New to Shopora?"}{" "}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className={cn(
                "font-semibold cursor-pointer",
                isAdminPortal
                  ? "text-slate-900 hover:text-indigo-600"
                  : "text-indigo-600 hover:text-indigo-700"
              )}
            >
              {isAdminPortal ? "Create admin account" : "Create a customer account"}
            </button>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="text-center">
        <div
          className={cn(
            "mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl",
            isAdminPortal
              ? "bg-slate-950 text-white"
              : "bg-indigo-50 text-indigo-600"
          )}
        >
          {isAdminPortal ? (
            <ShieldCheck className="h-5 w-5" />
          ) : (
            <UserCheck className="h-5 w-5" />
          )}
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          {isAdminPortal ? "Admin Sign In" : "Customer Sign In"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isAdminPortal
            ? "Sign in with your administrator credentials"
            : "Access your orders, wishlist, and synced cart"}
        </p>
      </div>

      {formContent}

      <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
        {!isAdminPortal ? (
          <p>
            Don&apos;t have an account?{" "}
            <Link
              href={`/register${callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Create one
            </Link>
          </p>
        ) : (
          <p className="text-xs text-slate-500">
            Shopping as a customer?{" "}
            <Link
              href="/login"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Go to User Sign In &rarr;
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
