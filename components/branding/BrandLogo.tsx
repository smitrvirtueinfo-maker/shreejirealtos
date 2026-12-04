import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "horizontal" | "vertical" | "icon";
  tone?: "dark" | "light" | "mono-dark" | "mono-light";
  className?: string;
}

export function BrandLogo({
  variant = "horizontal",
  tone = "dark",
  className,
}: BrandLogoProps) {
  const onDarkSurface = tone === "light" || tone === "mono-light";

  if (variant === "icon") {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center overflow-hidden rounded-lg",
          onDarkSurface && "bg-white p-1.5 shadow-sm",
          className
        )}
      >
        <Image
          src="/branding/logos/shreeji-official-icon.png"
          alt="Shreeji Realtors"
          width={40}
          height={40}
          className="h-8 w-8 object-contain"
          priority
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center",
        onDarkSurface && "rounded-xl bg-white px-4 py-2 shadow-sm",
        className
      )}
    >
      <Image
        src="/branding/logos/shreeji-official-logo.png"
        alt="Shreeji Realtors"
        width={360}
        height={112}
        className="h-9 w-auto object-contain sm:h-10"
        priority
      />
    </span>
  );
}
