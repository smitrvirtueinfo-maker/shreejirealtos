"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { InquiryForm } from "@/components/forms/InquiryForm";

const ALLOWED_INTERESTS = new Set([
  "Asset Disposition / Selling",
  "Residential Acquisition",
  "Executive Leasing",
  "Commercial & Retail",
  "Investment Consultation",
]);

export function ContactInquiryWrapper() {
  const searchParams = useSearchParams();
  const rawInterest = searchParams.get("interest") ?? "";
  const locality = searchParams.get("locality") ?? "";
  const propertyType = searchParams.get("propertyType") ?? "";

  const defaultInterest = ALLOWED_INTERESTS.has(rawInterest)
    ? rawInterest
    : "Asset Disposition / Selling";

  const isSeller = defaultInterest === "Asset Disposition / Selling";

  const messageParts: string[] = [];
  if (propertyType) messageParts.push(`Asset Type: ${propertyType}`);
  if (locality && locality !== "all") messageParts.push(`Locality: ${locality}`);
  const defaultMessage =
    messageParts.length > 0
      ? `Requesting a confidential valuation & advisory consultation (${messageParts.join(", ")}).`
      : "";

  return (
    <InquiryForm
      showVisitDate
      defaultInterest={defaultInterest}
      defaultMessage={defaultMessage}
      title={isSeller ? "Request a Private Property Valuation" : "Send an Advisory Inquiry"}
    />
  );
}
