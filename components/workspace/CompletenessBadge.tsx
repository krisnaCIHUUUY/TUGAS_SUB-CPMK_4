"use client";

import {
  hitungKelengkapanSupplier,
  labelKelengkapan,
} from "@/lib/domain/kelengkapan";
import type { Kriteria, Supplier } from "@/lib/domain/proyek";
import { Badge } from "@/components/ui/Badge";

interface CompletenessBadgeProps {
  supplier: Supplier;
  kriteria: readonly Kriteria[];
}

export function CompletenessBadge({
  supplier,
  kriteria,
}: CompletenessBadgeProps) {
  const status = hitungKelengkapanSupplier(supplier, kriteria);
  return (
    <Badge variant={status.lengkap ? "benefit" : "peringatan"}>
      {labelKelengkapan(status)}
    </Badge>
  );
}
