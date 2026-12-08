import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPortalView } from "@/components/auth/AuthPortalView";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; mode?: string }>;
}) {
  const params = await searchParams;
  const defaultRole = params.role === "admin" ? "admin" : "user";
  const defaultMode = params.mode === "register" ? "register" : "login";

  return (
    <Suspense
      fallback={
        <div className="mx-auto h-96 max-w-md animate-pulse rounded-3xl bg-white p-8 shadow-sm" />
      }
    >
      <AuthPortalView
        defaultRole={defaultRole}
        defaultUserMode={defaultMode}
        defaultAdminMode={defaultMode}
      />
    </Suspense>
  );
}
