import { ShieldCheck, Users } from "lucide-react";
import { AdminAccountsClient } from "@/components/admin/AdminAccountsClient";
import { requireAdmin } from "@/lib/auth-helpers";
import { connectDB } from "@/lib/mongodb";
import { formatDate } from "@/lib/utils";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export default async function AdminAccountsPage() {
  const currentAdmin = await requireAdmin();
  await connectDB();

  const [admins, customers, customerCount] = await Promise.all([
    User.find({ role: "ADMIN" })
      .sort({ createdAt: -1 })
      .select("name email createdAt")
      .lean(),
    User.find({ role: "USER" })
      .sort({ createdAt: -1 })
      .limit(20)
      .select("name email createdAt")
      .lean(),
    User.countDocuments({ role: "USER" }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Accounts &amp; Access
        </h2>
        <p className="text-sm text-slate-500">
          Manage store administrators, provision new admin access, and review registered customers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <AdminAccountsClient />
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">
              Active Administrators ({admins.length})
            </h3>
            <div className="mt-4 divide-y divide-slate-100">
              {admins.map((admin) => {
                const email = String(admin.email);
                const isSelf =
                  email.toLowerCase() === currentAdmin.email.toLowerCase();
                return (
                  <div
                    key={String(admin._id)}
                    className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {String(admin.name)}
                          </p>
                          {isSelf && (
                            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                              You
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-slate-500">{email}</p>
                      </div>
                    </div>

                    <span className="shrink-0 text-xs text-slate-400">
                      Added {formatDate(admin.createdAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Users className="h-4 w-4 text-emerald-600" />
                Registered Customers ({customerCount})
              </h3>
              {customerCount > 20 && (
                <span className="text-xs text-slate-400">Showing latest 20</span>
              )}
            </div>

            {customers.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No customer accounts registered yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {customers.map((customer) => (
                  <div
                    key={String(customer._id)}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {String(customer.name)}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {String(customer.email)}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">
                      Joined {formatDate(customer.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
