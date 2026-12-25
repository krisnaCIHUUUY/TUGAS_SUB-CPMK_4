"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, FolderOpen, Plus, RefreshCw } from "lucide-react";
import type { Proyek, ProyekInput } from "@/lib/domain/proyek";
import { getRepositori } from "@/lib/storage";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { KonfirmasiDialog } from "@/components/ui/KonfirmasiDialog";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import { FormProyekDialog } from "./FormProyekDialog";
import { KartuProyek } from "./KartuProyek";

type StatusDasbor = "memuat" | "siap" | "galat";
type DialogForm =
  | { mode: "buat" }
  | { mode: "ubah"; proyek: Proyek }
  | null;

function pesanGalat(galat: unknown): string {
  return galat instanceof Error ? galat.message : "Terjadi kesalahan yang tidak diketahui.";
}

export function DasborProyek() {
  const [status, setStatus] = useState<StatusDasbor>("memuat");
  const [daftar, setDaftar] = useState<Proyek[]>([]);
  const [galat, setGalat] = useState<string | null>(null);
  const [percobaan, setPercobaan] = useState(0);
  const [dialogForm, setDialogForm] = useState<DialogForm>(null);
  const [akanDihapus, setAkanDihapus] = useState<Proyek | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);
  const { tampilToast } = useToast();

  useEffect(() => {
    let unsubscribe = () => {};

    try {
      const repo = getRepositori();
      unsubscribe = repo.langgananDaftar(
        (items) => {
          setDaftar(items);
          setStatus("siap");
          setGalat(null);
        },
        (e) => {
          setGalat(e.message);
          setStatus("galat");
        },
      );
    } catch (e) {
      const pesan = pesanGalat(e);
      queueMicrotask(() => {
        setGalat(pesan);
        setStatus("galat");
      });
    }

    return () => unsubscribe();
  }, [percobaan]);

  async function simpanProyek(input: ProyekInput): Promise<void> {
    const repo = getRepositori();
    if (dialogForm?.mode === "ubah") {
      await repo.simpan({
        ...dialogForm.proyek,
        nama: input.nama,
        deskripsi: input.deskripsi ?? "",
      });
      tampilToast("Perubahan proyek disimpan.");
    } else {
      await repo.buat(input);
      tampilToast("Proyek baru berhasil dibuat.");
    }
    setDialogForm(null);
  }

  async function hapusProyek(): Promise<void> {
    if (!akanDihapus) return;
    setSedangHapus(true);
    try {
      await getRepositori().hapus(akanDihapus.id);
      tampilToast(`Proyek "${akanDihapus.nama}" dihapus.`);
      setAkanDihapus(null);
    } catch (e) {
      tampilToast(pesanGalat(e), "galat");
    } finally {
      setSedangHapus(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">
            Dasbor
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Proyek Keputusan
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
            Kelola studi seleksi supplier kosmetik dan lihat ringkasan datanya.
          </p>
        </div>
        <Button
          onClick={() => setDialogForm({ mode: "buat" })}
          className="w-full shrink-0 sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Proyek Baru
        </Button>
      </div>

      {status === "memuat" ? (
        <div aria-busy="true">
          <p className="sr-only" role="status">
            Memuat daftar proyek…
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <Card key={item} className="space-y-4 p-5">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-5 w-3/5" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex gap-2 pt-2">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <Skeleton className="h-11 w-full rounded-xl" />
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {status === "galat" ? (
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Gagal memuat proyek</p>
              <p className="mt-0.5 text-sm text-rose-800">{galat}</p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setStatus("memuat");
              setGalat(null);
              setPercobaan((nilai) => nilai + 1);
            }}
            className="shrink-0"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Coba Lagi
          </Button>
        </div>
      ) : null}

      {status === "siap" && daftar.length === 0 ? (
        <Card className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
            <FolderOpen className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-950">
            Belum ada proyek keputusan
          </h2>
          <p className="mt-1 max-w-md text-sm leading-relaxed text-slate-600">
            Mulai dengan membuat proyek pertama untuk menentukan kriteria, supplier, dan
            menghitung ranking TOPSIS.
          </p>
          <Button onClick={() => setDialogForm({ mode: "buat" })} className="mt-5">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Buat Proyek Pertama
          </Button>
        </Card>
      ) : null}

      {status === "siap" && daftar.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {daftar.map((proyek) => (
            <KartuProyek
              key={proyek.id}
              proyek={proyek}
              onUbah={(item) => setDialogForm({ mode: "ubah", proyek: item })}
              onHapus={(item) => setAkanDihapus(item)}
            />
          ))}
        </div>
      ) : null}

      {dialogForm ? (
        <FormProyekDialog
          key={dialogForm.mode === "ubah" ? dialogForm.proyek.id : "proyek-baru"}
          proyek={dialogForm.mode === "ubah" ? dialogForm.proyek : undefined}
          onClose={() => setDialogForm(null)}
          onSimpan={simpanProyek}
        />
      ) : null}

      <KonfirmasiDialog
        open={akanDihapus !== null}
        onClose={() => {
          if (!sedangHapus) setAkanDihapus(null);
        }}
        onConfirm={hapusProyek}
        title="Hapus Proyek?"
        description={
          akanDihapus
            ? `Proyek "${akanDihapus.nama}" beserta seluruh kriteria, supplier, dan nilainya akan dihapus permanen.`
            : ""
        }
        confirmLabel="Hapus Proyek"
        loadingLabel="Menghapus…"
        loading={sedangHapus}
      />
    </div>
  );
}
