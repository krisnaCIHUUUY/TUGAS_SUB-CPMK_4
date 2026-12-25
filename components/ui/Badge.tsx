import type { HTMLAttributes } from "react";
import { cn } from "./cn";

export type BadgeVariant = "benefit" | "cost" | "netral" | "violet" | "peringatan";

const varian: Record<BadgeVariant, string> = {
  benefit: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  cost: "bg-amber-50 text-amber-900 ring-amber-600/25",
  netral: "bg-slate-100 text-slate-700 ring-slate-600/15",
  violet: "bg-violet-50 text-violet-800 ring-violet-600/20",
  peringatan: "bg-amber-50 text-amber-900 ring-amber-600/25",
};

export function Badge({
  variant = "netral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        varian[variant],
        className,
      )}
      {...props}
    />
  );
}
