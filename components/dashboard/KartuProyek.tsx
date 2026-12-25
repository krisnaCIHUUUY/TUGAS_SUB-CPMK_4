import { ArrowRight, BookOpen, Clock3, Pencil, Trash2, Users } from "lucide-react";
import type { Proyek } from "@/lib/domain/proyek";
import { Badge } from "@/components/ui/Badge";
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
    <Card className="flex min-w-0 flex-col p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="break-words text-base font-semibold leading-snug text-slate-950">
            {proyek.nama}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-1">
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
            variant="ghost"
            size="icon"
            onClick={() => onHapus(proyek)}
            aria-label={`Hapus proyek ${proyek.nama}`}
            title="Hapus proyek"
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <p className="mt-2 line-clamp-2 min-h-10 break-words text-sm leading-relaxed text-slate-600">
        {proyek.deskripsi || <span className="italic text-slate-400">Tanpa deskripsi</span>}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge variant="netral">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          {proyek.kriteria.length} kriteria
        </Badge>
        <Badge variant="netral">
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          {proyek.alternatif.length} supplier
        </Badge>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
        <Clock3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Diperbarui {formatWaktu(proyek.diperbaruiPada)}</span>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <ButtonLink href={`/proyek/${proyek.id}`} className="w-full">
          Buka Proyek
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </ButtonLink>
      </div>
    </Card>
  );
}
