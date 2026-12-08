import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPortalView } from "@/components/auth/AuthPortalView";

export const metadata: Metadata = {
  title: "Create Account",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  const defaultRole = params.role === "admin" ? "admin" : "user";

  return (
    <Suspense
      fallback={
        <div className="mx-auto h-96 max-w-md animate-pulse rounded-3xl bg-white p-8 shadow-sm" />
      }
    >
      <AuthPortalView
        defaultRole={defaultRole}
        defaultUserMode="register"
        defaultAdminMode="register"
      />
    </Suspense>
  );
}
