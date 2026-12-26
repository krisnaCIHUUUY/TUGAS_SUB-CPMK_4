import type { HTMLAttributes } from "react";
import { cn } from "./cn";

export type BadgeVariant = "benefit" | "cost" | "netral" | "violet" | "peringatan";

const varian: Record<BadgeVariant, string> = {
  benefit: "bg-sage-50 text-sage-800",
  cost: "bg-ochre-50 text-ochre-800",
  netral: "bg-slate-100 text-slate-700",
  violet: "bg-plum-100 text-plum-800",
  peringatan: "bg-amber-50 text-amber-950",
};

export function Badge({
  variant = "netral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold",
        varian[variant],
        className,
      )}
      {...props}
    />
  );
}
