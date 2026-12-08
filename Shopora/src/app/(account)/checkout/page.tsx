import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/orders/CheckoutForm";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getServerCart } from "@/lib/services/cart.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/checkout");
  }

  const serverCart = await getServerCart(user.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-bold text-slate-900">Checkout</h1>
        <p className="mt-1 text-sm text-slate-600">
          Complete your delivery information to place your Cash on Delivery
          order.
        </p>
      </div>

      <CheckoutForm initialServerItems={serverCart} defaultName={user.name} />
    </div>
  );
}
