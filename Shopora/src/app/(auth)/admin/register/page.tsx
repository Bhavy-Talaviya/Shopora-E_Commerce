import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPortalView } from "@/components/auth/AuthPortalView";

export const metadata: Metadata = {
  title: "Create Admin Account",
};

export default function AdminRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto h-96 max-w-md animate-pulse rounded-3xl bg-white p-8 shadow-sm" />
      }
    >
      <AuthPortalView
        defaultRole="admin"
        defaultUserMode="register"
        defaultAdminMode="register"
      />
    </Suspense>
  );
}
