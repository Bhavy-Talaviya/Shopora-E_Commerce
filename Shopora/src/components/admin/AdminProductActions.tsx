"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit, ExternalLink, Eye, EyeOff, Trash2 } from "lucide-react";
import {
  deleteProductAction,
  toggleProductActiveAction,
} from "@/actions/product.actions";
import { toast } from "@/lib/stores/toast-store";

export function AdminProductActions({
  productId,
  productSlug,
  productName,
  isActive,
}: {
  productId: string;
  productSlug?: string;
  productName?: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleToggleActive = async () => {
    setBusy(true);
    try {
      const res = await toggleProductActiveAction(productId, !isActive);
      if (!res.success) {
        toast(res.error ?? "Failed to update visibility", "error");
        return;
      }
      toast(
        isActive ? "Product deactivated" : "Product activated",
        "success"
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    const label = productName ? `"${productName}"` : "this product";
    if (!window.confirm(`Remove or archive ${label}?`)) {
      return;
    }

    setBusy(true);
    try {
      const res = await deleteProductAction(productId);
      if (!res.success || !res.data) {
        toast(res.error ?? "Failed to remove product", "error");
        return;
      }
      toast(
        res.data.action === "deactivated"
          ? "Product deactivated (linked to past orders)"
          : "Product deleted permanently",
        "info"
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center justify-end gap-1.5">
      {productSlug && (
        <Link
          href={`/products/${productSlug}`}
          target="_blank"
          title="View live product page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      )}
      <Link
        href={`/admin/products/${productId}/edit`}
        title="Edit product"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
      >
        <Edit className="h-3.5 w-3.5" />
      </Link>
      <button
        type="button"
        disabled={busy}
        onClick={handleToggleActive}
        title={isActive ? "Deactivate product" : "Activate product"}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
      >
        {isActive ? (
          <EyeOff className="h-3.5 w-3.5" />
        ) : (
          <Eye className="h-3.5 w-3.5 text-emerald-600" />
        )}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={handleDelete}
        title="Delete or archive product"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 disabled:opacity-40 cursor-pointer"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
