import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type PremiumButtonVariant =
  | "primary"
  | "primary-dark"
  | "dark"
  | "outline"
  | "outline-orange"
  | "outline-dark"
  | "ghost-orange";

export type PremiumButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<PremiumButtonVariant, string> = {
  primary: "btn-premium btn-premium-primary",
  "primary-dark": "btn-premium btn-premium-primary-dark",
  dark: "btn-premium btn-premium-dark",
  outline: "btn-premium btn-premium-outline bg-transparent",
  "outline-orange": "btn-premium btn-premium-outline-orange bg-surface",
  "outline-dark": "btn-premium btn-premium-outline-dark bg-obsidian/50 backdrop-blur-md",
  "ghost-orange": "btn-premium btn-premium-ghost-orange bg-transparent",
};

const SIZE_CLASSES: Record<PremiumButtonSize, string> = {
  sm: "min-h-11 px-4 py-2 text-[11px] tracking-[0.18em] sm:min-h-10",
  md: "min-h-11 px-6 py-3 text-[11px] tracking-[0.18em]",
  lg: "min-h-[50px] px-7 py-3.5 text-[11px] tracking-[0.2em]",
};

export function premiumButtonClass({
  variant = "primary",
  size = "md",
  sheen = false,
  className,
}: {
  variant?: PremiumButtonVariant;
  size?: PremiumButtonSize;
  sheen?: boolean;
  className?: string;
} = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2.5 rounded-[2px] font-semibold uppercase",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    sheen && "hover-sheen",
    className
  );
}

interface PremiumButtonBaseProps {
  variant?: PremiumButtonVariant;
  size?: PremiumButtonSize;
  sheen?: boolean;
  className?: string;
  children: React.ReactNode;
}

type PremiumLinkProps = PremiumButtonBaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> & {
    href: string;
    external?: boolean;
  };

type PremiumNativeButtonProps = PremiumButtonBaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    href?: undefined;
  };

export type PremiumButtonProps = PremiumLinkProps | PremiumNativeButtonProps;

export function PremiumButton(props: PremiumButtonProps) {
  const {
    variant = "primary",
    size = "md",
    sheen = false,
    className,
    children,
    ...rest
  } = props;

  const classes = premiumButtonClass({ variant, size, sheen, className });

  if ("href" in props && props.href !== undefined) {
    const { href, external, ...anchorProps } = rest as Omit<
      PremiumLinkProps,
      keyof PremiumButtonBaseProps
    >;

    const isExternalOrHash =
      external ||
      href.startsWith("http") ||
      href.startsWith("tel:") ||
      href.startsWith("mailto:") ||
      href.startsWith("#");

    if (isExternalOrHash) {
      return (
        <a
          href={href}
          className={classes}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...anchorProps}
        >
          {children}
        </a>
      );
    }

    return (
      <Link href={href} className={classes} {...anchorProps}>
        {children}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest as Omit<
    PremiumNativeButtonProps,
    keyof PremiumButtonBaseProps
  >;

  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
