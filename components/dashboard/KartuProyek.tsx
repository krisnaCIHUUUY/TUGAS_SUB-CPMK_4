import { Pencil, Trash2 } from "lucide-react";
import type { Proyek } from "@/lib/domain/proyek";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

function formatWaktu(iso: string): string {
  const tanggal = new Date(iso);
  if (Number.isNaN(tanggal.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(tanggal);
}

interface KartuProyekProps {
  proyek: Proyek;
  onUbah: (proyek: Proyek) => void;
  onHapus: (proyek: Proyek) => void;
}

export function KartuProyek({ proyek, onUbah, onHapus }: KartuProyekProps) {
  return (
    <Card className="flex min-w-0 flex-col p-5 transition-colors hover:border-plum-300 sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <h2 className="min-w-0 break-words text-lg font-semibold leading-snug tracking-tight text-ink">
          {proyek.nama}
        </h2>
        <div className="-mr-2 -mt-2 flex shrink-0 items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onUbah(proyek)}
            aria-label={`Ubah proyek ${proyek.nama}`}
            title="Ubah proyek"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="danger-ghost"
            size="icon"
            onClick={() => onHapus(proyek)}
            aria-label={`Hapus proyek ${proyek.nama}`}
            title="Hapus proyek"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <p className="mt-2 line-clamp-2 min-h-10 break-words text-sm leading-relaxed text-ink-soft">
        {proyek.deskripsi || <span className="italic">Tanpa deskripsi</span>}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
        <span>
          <span className="font-semibold tabular-nums text-ink">
            {proyek.kriteria.length}
          </span>{" "}
          kriteria
        </span>
        <span aria-hidden="true" className="h-3 w-px bg-rule" />
        <span>
          <span className="font-semibold tabular-nums text-ink">
            {proyek.alternatif.length}
          </span>{" "}
          supplier
        </span>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-ink-soft">
        Diperbarui {formatWaktu(proyek.diperbaruiPada)}
      </p>

      <div className="mt-auto pt-5">
        <div className="border-t border-rule pt-4">
          <ButtonLink href={`/proyek/${proyek.id}`} variant="secondary" className="w-full">
            Buka Proyek
          </ButtonLink>
        </div>
      </div>
    </Card>
  );
}
