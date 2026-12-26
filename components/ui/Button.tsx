import Link from "next/link";
import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from "react";
import { cn } from "./cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "danger-ghost";
export type ButtonSize = "sm" | "md" | "icon";

const dasar =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-50";

const varian: Record<ButtonVariant, string> = {
  primary: "bg-plum-700 text-white hover:bg-plum-800 active:bg-plum-900",
  secondary:
    "border border-rule-strong bg-white text-ink hover:border-plum-400 hover:bg-plum-50 active:bg-plum-100",
  ghost: "text-ink-soft hover:bg-plum-50 hover:text-plum-800 active:bg-plum-100",
  danger: "bg-rose-700 text-white hover:bg-rose-800 active:bg-rose-900",
  "danger-ghost":
    "text-ink-soft hover:bg-rose-50 hover:text-rose-800 active:bg-rose-100",
};

const ukuran: Record<ButtonSize, string> = {
  sm: "min-h-11 px-3 text-sm",
  md: "min-h-11 px-4 text-sm",
  icon: "h-11 w-11 shrink-0",
};

export function kelasTombol(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(dasar, varian[variant], ukuran[size], className);
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
  }
>(function Button(
  { className, variant = "primary", size = "md", type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={kelasTombol(variant, size, className)}
      {...props}
    />
  );
});

export function ButtonLink({
  className,
  variant = "primary",
  size = "md",
  href,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <Link
      href={href}
      className={kelasTombol(variant, size, className)}
      {...props}
    />
  );
}
