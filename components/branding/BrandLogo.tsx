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
          "inline-flex items-center justify-center overflow-hidden rounded-[2px]",
          onDarkSurface && "bg-canvas p-1.5 ring-1 ring-white/15",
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
        onDarkSurface && "rounded-[2px] bg-canvas px-3.5 py-1.5 ring-1 ring-white/15",
        className
      )}
    >
      <Image
        src="/branding/logos/shreeji-official-logo.png"
        alt="Shreeji Realtors"
        width={360}
        height={112}
        className="h-8 w-auto object-contain sm:h-9"
        priority
      />
    </span>
  );
}
