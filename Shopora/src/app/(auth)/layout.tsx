import type { ReactNode } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-4 sm:px-6">
      <Link href="/" className="mb-3 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
          <ShoppingBag className="h-4 w-4" />
        </span>
        <span className="text-xl font-bold tracking-tight text-slate-900">
          Shop<span className="text-indigo-600">ora</span>
        </span>
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
