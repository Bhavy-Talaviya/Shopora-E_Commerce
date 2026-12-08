import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPortalView } from "@/components/auth/AuthPortalView";

export const metadata: Metadata = {
  title: "Admin Sign In",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const defaultAdminMode = params.mode === "register" ? "register" : "login";

  return (
    <Suspense
      fallback={
        <div className="mx-auto h-96 max-w-md animate-pulse rounded-3xl bg-white p-8 shadow-sm" />
      }
    >
      <AuthPortalView
        defaultRole="admin"
        defaultUserMode="login"
        defaultAdminMode={defaultAdminMode}
      />
    </Suspense>
  );
}
