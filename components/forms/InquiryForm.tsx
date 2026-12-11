"use client";

import React, { useState, useId, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import { submitInquiry } from "@/services/api";
import { PremiumButton } from "@/components/shared/PremiumButton";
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
      name: "",
      email: "",
      phone: "",
      interest: defaultInterest,
      preferredDate: "",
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
      reset({
        name: "",
        email: "",
        phone: "",
        interest: defaultInterest,
        preferredDate: "",
        message: "",
      });
    } catch {
      setServerError("Unable to submit inquiry right now. Please try again.");
    }
  };

  const errorTextClass = isDark ? "text-red-400" : "text-red-700";

  const staticLabelClass = cn(
    "block text-[10px] font-semibold uppercase tracking-[0.2em]",
    isDark ? "text-slate-light" : "text-slate"
  );

  const floatingFieldGroup = (hasError: boolean, isTextarea = false) =>
    cn(
      "group relative flex flex-col gap-1",
      isTextarea
        ? "[&:has(textarea:focus)_label]:top-0 [&:has(textarea:focus)_label]:text-[10px] [&:has(textarea:focus)_label]:font-semibold [&:has(textarea:focus)_label]:uppercase [&:has(textarea:focus)_label]:tracking-[0.2em] [&:has(textarea:not(:placeholder-shown))_label]:top-0 [&:has(textarea:not(:placeholder-shown))_label]:text-[10px] [&:has(textarea:not(:placeholder-shown))_label]:font-semibold [&:has(textarea:not(:placeholder-shown))_label]:uppercase [&:has(textarea:not(:placeholder-shown))_label]:tracking-[0.2em]"
        : "[&:has(input:focus)_label]:top-0 [&:has(input:focus)_label]:text-[10px] [&:has(input:focus)_label]:font-semibold [&:has(input:focus)_label]:uppercase [&:has(input:focus)_label]:tracking-[0.2em] [&:has(input:not(:placeholder-shown))_label]:top-0 [&:has(input:not(:placeholder-shown))_label]:text-[10px] [&:has(input:not(:placeholder-shown))_label]:font-semibold [&:has(input:not(:placeholder-shown))_label]:uppercase [&:has(input:not(:placeholder-shown))_label]:tracking-[0.2em]",
      hasError && "text-red-700"
    );

  const floatingLabelClass = (hasError: boolean) =>
    cn(
      "pointer-events-none absolute left-0 top-5 origin-left text-sm font-medium transition-[top,color,font-size,letter-spacing] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
      hasError
        ? errorTextClass
        : isDark
        ? "text-slate-light group-focus-within:text-brand-orange"
        : "text-slate group-focus-within:text-brand-orange-ink"
    );

  const hairlineInputClass = (hasError: boolean) =>
    cn(
      "w-full border-0 border-b bg-transparent px-0 pt-5 pb-2.5 text-base transition-colors focus:outline-none sm:text-[15px]",
      isDark
        ? "text-white placeholder:text-transparent focus:border-brand-orange"
        : "text-brand-black placeholder:text-transparent focus:border-brand-orange-ink",
      hasError
        ? isDark
          ? "border-red-400"
          : "border-red-700"
        : isDark
        ? "border-white/22"
        : "border-black/22"
    );

  const selectOrDateClass = cn(
    "mt-1.5 min-h-11 w-full rounded-[2px] border-0 border-b bg-transparent px-0 py-2 text-base focus:outline-none sm:text-[15px]",
    isDark
      ? "border-white/22 text-white focus:border-brand-orange"
      : "border-black/22 text-brand-black focus:border-brand-orange-ink"
  );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      aria-labelledby={headingId}
      noValidate
      className={cn(
        "relative overflow-hidden rounded-[4px] p-6 sm:p-8",
        isDark
          ? "editorial-card-dark text-white"
          : "editorial-card text-brand-black"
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
        Private Desk Inquiry
      </span>
      <h3
        id={headingId}
        className="mt-2 font-editorial text-2xl font-medium tracking-tight sm:text-3xl"
      >
        {title}
      </h3>
      <p
        className={cn(
          "mt-1.5 text-xs leading-relaxed",
          isDark ? "text-slate-light" : "text-slate"
        )}
      >
        Phase 1 frontend validation preview — submissions do not transmit to a live CRM yet.
      </p>

      {serverSuccess && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "mt-6 flex items-start gap-3 rounded-[2px] border border-l-2 p-4 text-sm",
            isDark
              ? "border-white/15 border-l-brand-orange bg-brand-orange/12 text-white"
              : "border-black/12 border-l-brand-orange-ink bg-brand-orange/8 text-brand-black"
          )}
        >
          <CheckCircle2
            className={cn(
              "mt-0.5 h-5 w-5 shrink-0",
              isDark ? "text-brand-orange" : "text-brand-orange-ink"
            )}
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">
              Inquiry Recorded ({serverSuccess.referenceId})
            </p>
            <p className="mt-1 text-xs opacity-85">{serverSuccess.message}</p>
          </div>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          aria-live="assertive"
          className={cn(
            "mt-6 flex items-start gap-3 rounded-[2px] border border-l-2 p-4 text-sm",
            isDark
              ? "border-red-400/35 border-l-red-400 bg-red-500/12 text-red-200"
              : "border-red-700/25 border-l-red-700 bg-red-500/8 text-red-700"
          )}
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="mt-7 space-y-6">
        {/* Full Name */}
        <div className={floatingFieldGroup(Boolean(errors.name))}>
          <label
            htmlFor={`${headingId}-name`}
            className={floatingLabelClass(Boolean(errors.name))}
          >
            Full Name <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${headingId}-name`}
            type="text"
            autoComplete="name"
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${headingId}-name-err` : undefined}
            placeholder=" "
            {...register("name")}
            className={hairlineInputClass(Boolean(errors.name))}
          />
          {errors.name && (
            <span
              id={`${headingId}-name-err`}
              className={cn("mt-1 flex items-center gap-1.5 text-xs", errorTextClass)}
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.name.message}</span>
            </span>
          )}
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Email */}
          <div className={floatingFieldGroup(Boolean(errors.email))}>
            <label
              htmlFor={`${headingId}-email`}
              className={floatingLabelClass(Boolean(errors.email))}
            >
              Email Address <span aria-hidden="true">*</span>
            </label>
            <input
              id={`${headingId}-email`}
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${headingId}-email-err` : undefined}
              placeholder=" "
              {...register("email")}
              className={hairlineInputClass(Boolean(errors.email))}
            />
            {errors.email && (
              <span
                id={`${headingId}-email-err`}
                className={cn("mt-1 flex items-center gap-1.5 text-xs", errorTextClass)}
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.email.message}</span>
              </span>
            )}
          </div>

          {/* Phone / WhatsApp */}
          <div className={floatingFieldGroup(Boolean(errors.phone))}>
            <label
              htmlFor={`${headingId}-phone`}
              className={floatingLabelClass(Boolean(errors.phone))}
            >
              Phone / WhatsApp <span aria-hidden="true">*</span>
            </label>
            <input
              id={`${headingId}-phone`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? `${headingId}-phone-err` : undefined}
              placeholder=" "
              {...register("phone")}
              className={hairlineInputClass(Boolean(errors.phone))}
            />
            {errors.phone && (
              <span
                id={`${headingId}-phone-err`}
                className={cn("mt-1 flex items-center gap-1.5 text-xs", errorTextClass)}
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.phone.message}</span>
              </span>
            )}
          </div>
        </div>

        <div className={cn("grid gap-6", showVisitDate ? "sm:grid-cols-2" : "")}>
          <div className={isDark ? "field-group-dark" : "field-group"}>
            <label htmlFor={`${headingId}-interest`} className={staticLabelClass}>
              Advisory Focus <span aria-hidden="true">*</span>
            </label>
            <select
              id={`${headingId}-interest`}
              required
              {...register("interest")}
              className={cn(
                selectOrDateClass,
                isDark && "bg-surface-charcoal [&>option]:bg-surface-charcoal"
              )}
            >
              <option value="Asset Disposition / Selling">Asset Disposition / Selling</option>
              <option value="Residential Acquisition">Residential Acquisition</option>
              <option value="Executive Leasing">Executive Leasing</option>
              <option value="Commercial & Retail">Commercial &amp; Retail</option>
              <option value="Investment Consultation">Investment Consultation</option>
            </select>
          </div>

          {showVisitDate && (
            <div className={isDark ? "field-group-dark" : "field-group"}>
              <label htmlFor={`${headingId}-date`} className={staticLabelClass}>
                Preferred Consultation Date
              </label>
              <input
                id={`${headingId}-date`}
                type="date"
                {...register("preferredDate")}
                className={selectOrDateClass}
              />
            </div>
          )}
        </div>

        {/* Message */}
        <div className={floatingFieldGroup(Boolean(errors.message), true)}>
          <label
            htmlFor={`${headingId}-message`}
            className={floatingLabelClass(Boolean(errors.message))}
          >
            Property Details / Requirements <span aria-hidden="true">*</span>
          </label>
          <textarea
            id={`${headingId}-message`}
            rows={3}
            required
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? `${headingId}-msg-err` : undefined}
            placeholder=" "
            {...register("message")}
            className={cn(hairlineInputClass(Boolean(errors.message)), "resize-y")}
          />
          {errors.message && (
            <span
              id={`${headingId}-msg-err`}
              className={cn("mt-1 flex items-center gap-1.5 text-xs", errorTextClass)}
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.message.message}</span>
            </span>
          )}
        </div>

        <PremiumButton
          type="submit"
          disabled={isSubmitting}
          variant={isDark ? "primary-dark" : "primary"}
          size="lg"
          sheen
          className="w-full disabled:pointer-events-none disabled:opacity-60"
        >
          <Send className="arrow-tr h-3.5 w-3.5" aria-hidden="true" />
          <span>{isSubmitting ? "Submitting..." : "Submit Advisory Request"}</span>
        </PremiumButton>
      </div>
    </form>
  );
}
