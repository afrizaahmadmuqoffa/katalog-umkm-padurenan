import type { ButtonHTMLAttributes } from "react";
import { joinClasses } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const BASE =
  "btn inline-flex min-h-[46px] items-center justify-center gap-[9px] rounded-[4px] border-2 px-[18px] text-sm font-black tracking-[0.01em] no-underline shadow-[0_2px_7px_rgba(59,42,30,0.12)] transition-[background-color,color,transform,box-shadow] duration-150 active:translate-y-[2px] active:shadow-[0_1px_0_rgba(59,42,30,0.12)] disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "border-primary-hover bg-primary text-paper hover:bg-primary-hover disabled:hover:bg-primary",
  secondary: "border-ink bg-surface text-ink hover:bg-paper disabled:hover:bg-surface",
  ghost:
    "border-transparent bg-transparent text-ink shadow-none hover:border-border hover:bg-surface disabled:hover:bg-transparent",
  danger:
    "border-[#8E3524] bg-error text-paper hover:bg-[#9E3E29] disabled:hover:bg-error",
};

export function buttonClasses(
  variant: ButtonVariant = "secondary",
  options?: { size?: "sm" | "md"; block?: boolean; className?: string }
) {
  return joinClasses(
    BASE,
    VARIANTS[variant],
    options?.size === "sm" && "min-h-11 gap-[7px] px-[13px] text-[12.5px]",
    options?.block && "w-full",
    options?.className
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  block = false,
  loading = false,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  block?: boolean;
  loading?: boolean;
}) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, { size, block, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin-slow rounded-full border-2 border-current border-r-transparent"
        />
      )}
      {children}
    </button>
  );
}
