"use client";

import { MODE_OPERASI } from "@/lib/config/mode";
import { cn } from "@/components/ui/cn";

export function ModeIndicator({ className }: { className?: string }) {
  const firebase = MODE_OPERASI === "firebase";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold",
        firebase
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-amber-200 bg-amber-50 text-amber-900",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-2 w-2 rounded-full",
          firebase ? "bg-emerald-500" : "bg-amber-500",
        )}
      />
      {firebase ? "Mode Firebase" : "Mode Lokal"}
    </span>
  );
}
