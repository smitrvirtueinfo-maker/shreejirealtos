import React from "react";
import { Eyebrow, DisplayHeading } from "@/components/shared/Primitives";
import { SplitTextReveal } from "@/components/shared/MotionPrimitives";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  index?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  index,
  align = "left",
  tone = "light",
  className,
}: SectionHeaderProps) {
  const isCenter = align === "center";
  const isDark = tone === "dark";

  return (
    <div className={cn("max-w-3xl", isCenter && "mx-auto text-center", className)}>
      <Eyebrow
        index={index}
        tone={isDark ? "dark" : "light"}
        align={align}
        className="mb-4"
      >
        {eyebrow}
      </Eyebrow>
      <DisplayHeading
        as="h2"
        size="section"
        tone={isDark ? "dark" : "light"}
      >
        <SplitTextReveal>{title}</SplitTextReveal>
      </DisplayHeading>
      {description && (
        <p
          className={cn(
            "mt-4 max-w-2xl text-sm leading-relaxed sm:text-base",
            isCenter && "mx-auto",
            isDark ? "text-slate-light" : "text-slate"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
