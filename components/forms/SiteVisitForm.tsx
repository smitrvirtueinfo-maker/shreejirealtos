"use client";

import React, { useEffect, useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CalendarClock, CheckCircle2, Phone } from "lucide-react";
import { bookSiteVisit } from "@/services/api";
import { PremiumButton } from "@/components/shared/PremiumButton";
import { cn } from "@/lib/utils";

const siteVisitSchema = z.object({
  visitorName: z.string().min(2, "Please enter your full name (at least 2 characters)."),
  visitorEmail: z.string().email("Please enter a valid email address."),
  visitorPhone: z
    .string()
    .min(10, "Please enter a valid 10-digit phone or WhatsApp number.")
    .max(16, "Phone number appears too long."),
  scheduledAt: z
    .string()
    .min(1, "Please select a preferred date and time.")
    .refine(
      (val) => {
        const parsed = Date.parse(val);
        return !Number.isNaN(parsed) && parsed > Date.now();
      },
      { message: "Preferred visit time must be in the future." }
    ),
  durationMinutes: z.number().int().min(30).max(120),
  notes: z.string().max(400).optional(),
});

type SiteVisitFormValues = z.infer<typeof siteVisitSchema>;

interface SiteVisitFormProps {
  projectId?: string;
  propertyId?: string;
  contextLabel?: string;
  defaultNotes?: string;
  tone?: "light" | "dark";
  title?: string;
  onSuccess?: (referenceCode: string) => void;
}

function getDefaultFutureSlot(): string {
  const target = new Date(Date.now() + 24 * 60 * 60 * 1000);
  target.setHours(11, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}T${pad(
    target.getHours()
  )}:00`;
}

export function SiteVisitForm({
  projectId,
  propertyId,
  contextLabel,
  defaultNotes = "",
  tone = "dark",
  title = "Book a Private Site Visit",
  onSuccess,
}: SiteVisitFormProps) {
  const headingId = useId();
  const isDark = tone === "dark";
  const [minDateTime, setMinDateTime] = useState("");

  const [serverResult, setServerResult] = useState<{
    referenceCode: string;
  } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SiteVisitFormValues>({
    resolver: zodResolver(siteVisitSchema),
    mode: "onTouched",
    defaultValues: {
      visitorName: "",
      visitorEmail: "",
      visitorPhone: "",
      scheduledAt: "",
      durationMinutes: 60,
      notes: defaultNotes,
    },
  });

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const now = new Date(Date.now() + 30 * 60 * 1000);
      const pad = (n: number) => String(n).padStart(2, "0");
      setMinDateTime(
        `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(
          now.getHours()
        )}:${pad(now.getMinutes())}`
      );
      setValue("scheduledAt", getDefaultFutureSlot());
    });
    return () => window.cancelAnimationFrame(id);
  }, [setValue]);

  const onSubmit = async (data: SiteVisitFormValues) => {
    setServerError(null);
    setServerResult(null);
    try {
      const isoDate = new Date(data.scheduledAt).toISOString();
      const res = await bookSiteVisit({
        visitorName: data.visitorName,
        visitorEmail: data.visitorEmail,
        visitorPhone: data.visitorPhone,
        projectId,
        propertyId,
        scheduledAt: isoDate,
        durationMinutes: data.durationMinutes,
        notes: [contextLabel, data.notes].filter(Boolean).join(" — "),
      });
      setServerResult({ referenceCode: res.referenceCode });
      onSuccess?.(res.referenceCode);
      reset({
        visitorName: "",
        visitorEmail: "",
        visitorPhone: "",
        scheduledAt: getDefaultFutureSlot(),
        durationMinutes: 60,
        notes: "",
      });
    } catch {
      setServerError(
        "Live scheduling backend is currently offline in this preview. Please call or WhatsApp +91 89808 00903 to confirm your visit slot."
      );
    }
  };

  const errorTextClass = isDark ? "text-red-400" : "text-red-700";
  const staticLabelClass = cn(
    "block text-[10px] font-semibold uppercase tracking-[0.2em]",
    isDark ? "text-slate-light" : "text-slate"
  );
  const inputClass = (hasError: boolean) =>
    cn(
      "mt-1.5 min-h-11 w-full rounded-[2px] border-0 border-b bg-transparent px-0 py-2 text-base transition-colors focus:outline-none sm:text-[15px]",
      isDark
        ? "text-white placeholder:text-slate-light/60 focus:border-brand-orange"
        : "text-brand-black placeholder:text-slate/60 focus:border-brand-orange-ink",
      hasError
        ? isDark
          ? "border-red-400"
          : "border-red-700"
        : isDark
        ? "border-white/22"
        : "border-black/22"
    );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      aria-labelledby={headingId}
      noValidate
      className={cn(
        "relative overflow-hidden rounded-[4px] p-5 sm:p-7",
        isDark ? "bg-obsidian text-white" : "bg-white text-brand-black"
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-brand-orange"
      />

      <span
        className={cn(
          "text-[10px] font-semibold uppercase tracking-[0.24em]",
          isDark ? "text-brand-orange" : "text-brand-orange-ink"
        )}
      >
        Chauffeur &amp; Advisor Guided Viewing
      </span>
      <h3
        id={headingId}
        className="mt-1.5 font-editorial text-2xl font-medium tracking-tight sm:text-3xl"
      >
        {title}
      </h3>
      {contextLabel && (
        <p className={cn("mt-1 text-xs", isDark ? "text-ember" : "text-slate")}>
          Focus: {contextLabel}
        </p>
      )}

      {serverResult && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "mt-5 flex items-start gap-3 rounded-[2px] border border-l-2 p-4 text-sm",
            isDark
              ? "border-white/15 border-l-emerald-400 bg-emerald-500/12 text-white"
              : "border-black/15 border-l-emerald-600 bg-emerald-50 text-brand-black"
          )}
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <div>
            <p className="font-semibold">Site visit request recorded.</p>
            <p className={cn("mt-1 text-xs", isDark ? "text-slate-light" : "text-slate")}>
              Reference:{" "}
              <span className="font-mono font-semibold text-brand-orange">
                {serverResult.referenceCode}
              </span>
              . Our South Bopal advisory desk will confirm entry access prior to arrival.
            </p>
          </div>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className={cn(
            "mt-5 flex items-start gap-3 rounded-[2px] border p-3.5 text-xs leading-relaxed",
            isDark
              ? "border-red-400/40 bg-red-500/10 text-red-200"
              : "border-red-300 bg-red-50 text-red-900"
          )}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-1.5">
            <p>{serverError}</p>
            <a
              href="https://wa.me/918980800903"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-brand-orange underline underline-offset-4"
            >
              <Phone className="h-3 w-3" aria-hidden="true" />
              <span>Confirm via WhatsApp Desk</span>
            </a>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${headingId}-name`} className={staticLabelClass}>
            Full Name *
          </label>
          <input
            id={`${headingId}-name`}
            type="text"
            autoComplete="name"
            placeholder="e.g. Aarav Patel"
            {...register("visitorName")}
            aria-invalid={errors.visitorName ? "true" : "false"}
            className={inputClass(Boolean(errors.visitorName))}
          />
          {errors.visitorName && (
            <p className={cn("mt-1 text-xs", errorTextClass)}>{errors.visitorName.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`${headingId}-phone`} className={staticLabelClass}>
            Phone / WhatsApp *
          </label>
          <input
            id={`${headingId}-phone`}
            type="tel"
            autoComplete="tel"
            placeholder="+91 98..."
            {...register("visitorPhone")}
            aria-invalid={errors.visitorPhone ? "true" : "false"}
            className={inputClass(Boolean(errors.visitorPhone))}
          />
          {errors.visitorPhone && (
            <p className={cn("mt-1 text-xs", errorTextClass)}>{errors.visitorPhone.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`${headingId}-email`} className={staticLabelClass}>
            Email Address *
          </label>
          <input
            id={`${headingId}-email`}
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            {...register("visitorEmail")}
            aria-invalid={errors.visitorEmail ? "true" : "false"}
            className={inputClass(Boolean(errors.visitorEmail))}
          />
          {errors.visitorEmail && (
            <p className={cn("mt-1 text-xs", errorTextClass)}>{errors.visitorEmail.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`${headingId}-scheduled`} className={staticLabelClass}>
            Preferred Date &amp; Time *
          </label>
          <input
            id={`${headingId}-scheduled`}
            type="datetime-local"
            min={minDateTime}
            {...register("scheduledAt")}
            aria-invalid={errors.scheduledAt ? "true" : "false"}
            className={inputClass(Boolean(errors.scheduledAt))}
          />
          {errors.scheduledAt && (
            <p className={cn("mt-1 text-xs", errorTextClass)}>{errors.scheduledAt.message}</p>
          )}
        </div>

        <div>
          <label htmlFor={`${headingId}-duration`} className={staticLabelClass}>
            Session Duration
          </label>
          <select
            id={`${headingId}-duration`}
            {...register("durationMinutes", { valueAsNumber: true })}
            className={cn(
              inputClass(false),
              isDark ? "bg-obsidian text-white" : "bg-white text-brand-black"
            )}
          >
            <option value={30}>30 Minutes — Walkthrough</option>
            <option value={60}>60 Minutes — Full Viewing</option>
            <option value={90}>90 Minutes — Portfolio Tour</option>
          </select>
        </div>

        <div>
          <label htmlFor={`${headingId}-notes`} className={staticLabelClass}>
            Requirements / Unit Focus
          </label>
          <input
            id={`${headingId}-notes`}
            type="text"
            placeholder="e.g. Sunset orientation or floor preference"
            {...register("notes")}
            className={inputClass(Boolean(errors.notes))}
          />
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
        <span className={cn("text-[11px]", isDark ? "text-slate-light" : "text-slate")}>
          Private appointments arranged across West Ahmedabad.
        </span>
        <PremiumButton
          type="submit"
          variant={isDark ? "primary-dark" : "primary"}
          size="md"
          sheen
          disabled={isSubmitting}
        >
          <CalendarClock className="h-4 w-4" aria-hidden="true" />
          <span>{isSubmitting ? "Scheduling..." : "Confirm Site Visit"}</span>
        </PremiumButton>
      </div>
    </form>
  );
}
