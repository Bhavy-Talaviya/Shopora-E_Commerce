"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Info, ShieldCheck, UserCheck } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { cn } from "@/lib/utils";

interface AuthPortalViewProps {
  defaultRole?: "admin" | "user";
  defaultUserMode?: "login" | "register";
  defaultAdminMode?: "login" | "register";
}

export function AuthPortalView({
  defaultRole = "user",
  defaultUserMode = "login",
  defaultAdminMode = "login",
}: AuthPortalViewProps) {
  const searchParams = useSearchParams();
  const isCheckoutRedirect =
    searchParams.get("callbackUrl") === "/checkout" ||
    searchParams.get("reason") === "checkout";

  const [roleTab, setRoleTab] = useState<"admin" | "user">(defaultRole);
  const [userMode, setUserMode] = useState<"login" | "register">(
    defaultUserMode
  );
  const [adminMode, setAdminMode] = useState<"login" | "register">(
    defaultAdminMode
  );

  const activeMode = roleTab === "admin" ? adminMode : userMode;
  const setActiveMode = (mode: "login" | "register") => {
    if (roleTab === "admin") {
      setAdminMode(mode);
    } else {
      setUserMode(mode);
    }
  };

  const isAdmin = roleTab === "admin";

  return (
    <div className="mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
      {/* Top Role Tabs: Admin | User */}
      <div
        role="tablist"
        aria-label="Account role"
        className="grid grid-cols-2 gap-1.5 border-b border-slate-200 bg-slate-100 p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={isAdmin}
          onClick={() => setRoleTab("admin")}
          className={cn(
            "inline-flex h-10 items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-all cursor-pointer",
            isAdmin
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-white/80 hover:text-slate-900"
          )}
        >
          <ShieldCheck className="h-4 w-4" />
          Admin
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={!isAdmin}
          onClick={() => setRoleTab("user")}
          className={cn(
            "inline-flex h-10 items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-all cursor-pointer",
            !isAdmin
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-white/80 hover:text-slate-900"
          )}
        >
          <UserCheck className="h-4 w-4" />
          User
        </button>
      </div>

      {/* Header Banner */}
      <div className="bg-gradient-to-b from-indigo-50/80 to-white px-5 pt-4 pb-2.5 text-center text-slate-900 sm:px-7">
        <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
          {isAdmin ? (
            <ShieldCheck className="h-4 w-4" />
          ) : (
            <UserCheck className="h-4 w-4" />
          )}
        </div>

        <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
          {isAdmin
            ? adminMode === "login"
              ? "Admin Sign In"
              : "Create Admin Account"
            : userMode === "login"
            ? "User Sign In"
            : "Create User Account"}
        </h1>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
          {isAdmin
            ? adminMode === "login"
              ? "Sign in to manage products, inventory, and orders"
              : "Create a store administrator account"
            : userMode === "login"
            ? "Access your cart, wishlist, and order history"
            : "Join Shopora for fast Cash on Delivery checkout"}
        </p>

        {/* Action Switcher: Sign In | Create Account */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "login"}
            onClick={() => setActiveMode("login")}
            className={cn(
              "h-8 rounded-lg text-xs font-semibold transition-all sm:text-sm cursor-pointer",
              activeMode === "login"
                ? "bg-white text-indigo-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "register"}
            onClick={() => setActiveMode("register")}
            className={cn(
              "h-8 rounded-lg text-xs font-semibold transition-all sm:text-sm cursor-pointer",
              activeMode === "register"
                ? "bg-white text-indigo-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            Create Account
          </button>
        </div>
      </div>

      {/* Form Body */}
      <div className="px-5 pb-5 pt-1 sm:px-7 sm:pb-6">
        {!isAdmin && isCheckoutRedirect && (
          <div
            role="status"
            className="mt-2 flex items-start gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3.5 py-2.5 text-xs text-indigo-800"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <span>
              <strong>Sign in first</strong> to proceed to checkout. Your saved
              cart items will open automatically once signed in.
            </span>
          </div>
        )}
        {activeMode === "login" ? (
          <LoginForm
            key={`login-${roleTab}`}
            portal={roleTab}
            embedded
            onSwitchToRegister={() => setActiveMode("register")}
            onSwitchRole={(targetRole) => {
              setRoleTab(targetRole);
              if (targetRole === "admin") setAdminMode("login");
              else setUserMode("login");
            }}
          />
        ) : (
          <RegisterForm
            key={`register-${roleTab}`}
            portal={roleTab}
            embedded
            onSwitchToLogin={() => setActiveMode("login")}
          />
        )}
      </div>
    </div>
  );
}
