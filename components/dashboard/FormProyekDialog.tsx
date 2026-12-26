"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Proyek, ProyekInput } from "@/lib/domain/proyek";
import { validasiProyek } from "@/lib/domain/proyek";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Textarea } from "@/components/ui/Input";

interface FormProyekDialogProps {
  proyek?: Proyek;
  onClose: () => void;
  onSimpan: (input: ProyekInput) => Promise<void>;
}

const ID_FORM = "form-proyek";

export function FormProyekDialog({ proyek, onClose, onSimpan }: FormProyekDialogProps) {
  const modeUbah = Boolean(proyek);
  const [nama, setNama] = useState(proyek?.nama ?? "");
  const [deskripsi, setDeskripsi] = useState(proyek?.deskripsi ?? "");
  const [errors, setErrors] = useState<{ nama?: string }>({});
  const [galatSimpan, setGalatSimpan] = useState<string | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const refNama = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const hasil = validasiProyek({ nama, deskripsi });
    setErrors(hasil.errors);
    if (!hasil.valid) {
      refNama.current?.focus();
      return;
    }

    setMenyimpan(true);
    setGalatSimpan(null);
    try {
      await onSimpan({ nama, deskripsi });
    } catch (galat) {
      setGalatSimpan(
        galat instanceof Error ? galat.message : "Proyek gagal disimpan. Coba lagi.",
      );
      setMenyimpan(false);
    }
  }

  return (
    <Dialog
      open
      onClose={() => {
        if (!menyimpan) onClose();
      }}
      title={modeUbah ? "Ubah Proyek" : "Proyek Baru"}
      description={
        modeUbah
          ? "Perbarui nama atau deskripsi proyek keputusan."
          : "Buat wadah baru untuk studi seleksi supplier."
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={menyimpan}>
            Batal
          </Button>
          <Button type="submit" form={ID_FORM} disabled={menyimpan}>
            {menyimpan ? "Menyimpan…" : modeUbah ? "Simpan Perubahan" : "Simpan Proyek"}
          </Button>
        </>
      }
    >
      <form id={ID_FORM} onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          ref={refNama}
          label="Nama proyek"
          required
          value={nama}
          onChange={(event) => {
            setNama(event.target.value);
            if (errors.nama) setErrors({});
          }}
          error={errors.nama}
          placeholder="Contoh: Seleksi Supplier Kemasan Q1"
          disabled={menyimpan}
          data-autofocus
        />
        <Textarea
          label="Deskripsi (opsional)"
          value={deskripsi}
          onChange={(event) => setDeskripsi(event.target.value)}
          placeholder="Tujuan atau catatan singkat proyek"
          disabled={menyimpan}
        />
        {galatSimpan ? (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-900"
          >
            {galatSimpan}
          </div>
        ) : null}
      </form>
    </Dialog>
  );
}
