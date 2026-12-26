"use client";

import { MODE_OPERASI } from "@/lib/config/mode";
import { cn } from "@/components/ui/cn";

export function ModeIndicator({ className }: { className?: string }) {
  const firebase = MODE_OPERASI === "firebase";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-semibold",
        firebase
          ? "border-sage-100 bg-sage-50 text-sage-800"
          : "border-amber-300 bg-amber-50 text-amber-950",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          firebase ? "bg-sage-700" : "bg-amber-600",
        )}
      />
      {firebase ? "Mode Firebase" : "Mode Lokal"}
    </span>
  );
}
