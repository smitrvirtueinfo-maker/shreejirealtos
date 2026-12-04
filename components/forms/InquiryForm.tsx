"use client";

import React, { useState, useId, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import { submitInquiry } from "@/services/api";
import { cn } from "@/lib/utils";

const inquirySchema = z.object({
  name: z.string().min(2, "Please enter your full name (at least 2 characters)."),
  email: z.string().email("Please enter a valid email address."),
  phone: z
    .string()
    .min(10, "Please enter a valid 10-digit phone or WhatsApp number.")
    .max(16, "Phone number appears too long."),
  interest: z.string().min(1, "Please select your area of interest."),
  preferredDate: z.string().optional(),
  message: z
    .string()
    .min(10, "Please share a brief note about your requirements (at least 10 characters)."),
});

type InquiryFormValues = z.infer<typeof inquirySchema>;

interface InquiryFormProps {
  propertyId?: string;
  defaultInterest?: string;
  defaultMessage?: string;
  showVisitDate?: boolean;
  tone?: "light" | "dark";
  title?: string;
}

export function InquiryForm({
  propertyId,
  defaultInterest = "Residential Acquisition",
  defaultMessage = "",
  showVisitDate = true,
  tone = "light",
  title = "Request Private Consultation",
}: InquiryFormProps) {
  const headingId = useId();
  const isDark = tone === "dark";
  const [serverSuccess, setServerSuccess] = useState<{
    referenceId: string;
    message: string;
  } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    mode: "onTouched",
    defaultValues: {
      interest: defaultInterest,
      message: defaultMessage,
    },
  });

  useEffect(() => {
    if (defaultInterest) setValue("interest", defaultInterest);
    if (defaultMessage) setValue("message", defaultMessage);
  }, [defaultInterest, defaultMessage, setValue]);

  const onSubmit = async (data: InquiryFormValues) => {
    setServerError(null);
    try {
      const res = await submitInquiry({ ...data, propertyId });
      setServerSuccess({ referenceId: res.referenceId, message: res.message });
      reset({ interest: defaultInterest, message: "" });
    } catch {
      setServerError("Unable to submit inquiry right now. Please try again.");
    }
  };

  const labelClass = cn(
    "text-xs font-semibold uppercase tracking-wider",
    isDark ? "text-white/90" : "text-brand-black"
  );

  const inputClass = cn(
    "w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:outline-none",
    isDark
      ? "border-white/20 bg-brand-black text-white placeholder:text-slate-light/70 focus:border-brand-orange"
      : "border-black/18 bg-canvas/60 text-brand-black placeholder:text-slate/70 focus:border-brand-orange focus:bg-white"
  );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      aria-labelledby={headingId}
      noValidate
      className={cn(
        "rounded-2xl p-6 sm:p-8",
        isDark
          ? "editorial-card-dark text-white"
          : "editorial-card text-brand-black"
      )}
    >
      <h3 id={headingId} className="font-editorial text-2xl font-medium sm:text-3xl">
        {title}
      </h3>
      <p className={cn("mt-1.5 text-xs", isDark ? "text-slate-light" : "text-slate")}>
        Phase 1 frontend validation preview — submissions do not transmit to a live CRM yet.
      </p>

      {serverSuccess && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "mt-5 flex items-start gap-3 rounded-xl border border-brand-orange/50 bg-brand-orange/10 p-4 text-sm",
            isDark ? "text-white" : "text-brand-black"
          )}
        >
          <CheckCircle2
            className={cn("mt-0.5 h-5 w-5 shrink-0", isDark ? "text-brand-orange" : "text-brand-orange-ink")}
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Inquiry Recorded ({serverSuccess.referenceId})</p>
            <p className="mt-1 text-xs opacity-85">{serverSuccess.message}</p>
          </div>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-5 flex items-start gap-3 rounded-xl border border-red-600/35 bg-red-500/10 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="mt-6 space-y-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${headingId}-name`} className={labelClass}>
            Full Name <span aria-hidden="true" className="text-brand-orange-ink">*</span>
          </label>
          <input
            id={`${headingId}-name`}
            type="text"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${headingId}-name-err` : undefined}
            placeholder="Your full name"
            {...register("name")}
            className={inputClass}
          />
          {errors.name && (
            <span id={`${headingId}-name-err`} className="text-xs text-red-700">
              {errors.name.message}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${headingId}-email`} className={labelClass}>
              Email <span aria-hidden="true" className="text-brand-orange-ink">*</span>
            </label>
            <input
              id={`${headingId}-email`}
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${headingId}-email-err` : undefined}
              placeholder="name@example.com"
              {...register("email")}
              className={inputClass}
            />
            {errors.email && (
              <span id={`${headingId}-email-err`} className="text-xs text-red-700">
                {errors.email.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${headingId}-phone`} className={labelClass}>
              Phone / WhatsApp <span aria-hidden="true" className="text-brand-orange-ink">*</span>
            </label>
            <input
              id={`${headingId}-phone`}
              type="tel"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? `${headingId}-phone-err` : undefined}
              placeholder="+91 98XXX XXXXX"
              {...register("phone")}
              className={inputClass}
            />
            {errors.phone && (
              <span id={`${headingId}-phone-err`} className="text-xs text-red-700">
                {errors.phone.message}
              </span>
            )}
          </div>
        </div>

        <div className={cn("grid gap-4", showVisitDate ? "sm:grid-cols-2" : "")}>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${headingId}-interest`} className={labelClass}>
              Advisory Focus <span aria-hidden="true" className="text-brand-orange-ink">*</span>
            </label>
            <select
              id={`${headingId}-interest`}
              {...register("interest")}
              className={inputClass}
            >
              <option value="Asset Disposition / Selling">Asset Disposition / Selling</option>
              <option value="Residential Acquisition">Residential Acquisition</option>
              <option value="Executive Leasing">Executive Leasing</option>
              <option value="Commercial & Retail">Commercial &amp; Retail</option>
              <option value="Investment Consultation">Investment Consultation</option>
            </select>
          </div>

          {showVisitDate && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${headingId}-date`} className={labelClass}>
                Preferred Consultation Date
              </label>
              <input
                id={`${headingId}-date`}
                type="date"
                {...register("preferredDate")}
                className={inputClass}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${headingId}-message`} className={labelClass}>
            Property Details / Requirements <span aria-hidden="true" className="text-brand-orange-ink">*</span>
          </label>
          <textarea
            id={`${headingId}-message`}
            rows={4}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? `${headingId}-msg-err` : undefined}
            placeholder="Share Ahmedabad locality, property configuration, area, or timeline..."
            {...register("message")}
            className={inputClass}
          />
          {errors.message && (
            <span id={`${headingId}-msg-err`} className="text-xs text-red-700">
              {errors.message.message}
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-orange-btn px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-brand-black disabled:opacity-60"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isSubmitting ? "Submitting..." : "Submit Advisory Request"}</span>
        </button>
      </div>
    </form>
  );
}
