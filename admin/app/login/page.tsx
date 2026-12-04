"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock, ArrowRight } from "lucide-react";
import { useAdminAuth } from "@/components/AdminAuthContext";

const loginSchema = z.object({
  email: z.string().email("Valid staff email is required."),
  password: z.string().min(1, "Password is required."),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const { login } = useAdminAuth();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setError(null);
    try {
      await login(values.email, values.password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#17191B] px-5 text-[#F6F3ED]">
      <div className="w-full max-w-md border border-[#C6A46B]/30 bg-[#1E2124] p-8 sm:p-10 shadow-2xl">
        <div className="flex flex-col items-start gap-2">
          <span className="inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-sm">
            <img
              src="/branding/logos/shreeji-official-logo.png"
              alt="Shreeji Realtors"
              className="h-9 w-auto object-contain"
            />
          </span>
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#C6A46B]">
            admin.shreejirealtors.com
          </p>
        </div>

        <p className="mt-6 text-sm text-[#F6F3ED]/70">
          Sign in with your authorized staff credentials to access the CRM,
          inventory, and CMS console.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs uppercase tracking-wider text-[#F6F3ED]/80">
              Staff Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              {...register("email")}
              placeholder="admin@shreejirealtors.com"
              className="mt-1.5 h-11 w-full border border-white/15 bg-[#17191B] px-3.5 text-sm text-white focus:border-[#C6A46B] focus:outline-none"
            />
            {errors.email && (
              <span className="mt-1 block text-xs text-red-400">{errors.email.message}</span>
            )}
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs uppercase tracking-wider text-[#F6F3ED]/80">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              {...register("password")}
              className="mt-1.5 h-11 w-full border border-white/15 bg-[#17191B] px-3.5 text-sm text-white focus:border-[#C6A46B] focus:outline-none"
            />
            {errors.password && (
              <span className="mt-1 block text-xs text-red-400">{errors.password.message}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 bg-[#C6A46B] text-xs font-semibold uppercase tracking-[0.18em] text-[#17191B] transition-colors hover:bg-[#F6F3ED]"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{isSubmitting ? "Authenticating..." : "Enter Admin Console"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
