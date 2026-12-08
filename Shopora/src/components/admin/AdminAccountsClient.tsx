"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock, Mail, ShieldPlus, User as UserIcon } from "lucide-react";
import { createAdminByAdminAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/Button";
import { toast } from "@/lib/stores/toast-store";
import {
  registerFormSchema,
  type RegisterFormInput,
} from "@/lib/validations/auth";

export function AdminAccountsClient() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: RegisterFormInput) => {
    setServerError(null);
    const res = await createAdminByAdminAction({
      name: data.name,
      email: data.email,
      password: data.password,
    });
    if (!res.success || !res.data) {
      const msg = res.error ?? "Failed to create admin account";
      setServerError(msg);
      toast(msg, "error");
      return;
    }

    toast("Admin account created", "success", res.data.email);
    reset();
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
    >
      <div>
        <h3 className="text-base font-bold text-slate-900">
          Create New Admin Account
        </h3>
        <p className="text-xs text-slate-500">
          Add another store administrator directly from your authenticated
          session.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      <div>
        <label
          htmlFor="new-admin-name"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
        >
          Full Name
        </label>
        <div className="relative mt-1.5">
          <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="new-admin-name"
            type="text"
            {...register("name")}
            placeholder="Co-Admin Name"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        {errors.name && (
          <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="new-admin-email"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
        >
          Admin Email
        </label>
        <div className="relative mt-1.5">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="new-admin-email"
            type="email"
            {...register("email")}
            placeholder="staff@shopora.com"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        {errors.email && (
          <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="new-admin-password"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
        >
          Password
        </label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="new-admin-password"
            type={showPassword ? "text" : "password"}
            {...register("password")}
            placeholder="Minimum 6 characters"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-10 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="new-admin-confirm"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
        >
          Confirm Password
        </label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="new-admin-confirm"
            type={showConfirm ? "text" : "password"}
            {...register("confirmPassword")}
            placeholder="Re-enter password"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-10 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowConfirm((p) => !p)}
            aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            {showConfirm ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="mt-1 text-xs text-rose-600">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <Button type="submit" isLoading={isSubmitting} className="w-full">
        <ShieldPlus className="h-4 w-4" />
        Create Admin Account
      </Button>
    </form>
  );
}
