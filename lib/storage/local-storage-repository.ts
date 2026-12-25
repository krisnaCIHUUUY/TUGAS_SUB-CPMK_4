import {
  buatId,
  buatProyekBaru,
  validasiProyek,
  type Proyek,
  type ProyekInput,
} from "@/lib/domain/proyek";
import type { ProyekRepository, Unsubscribe } from "./types";

export const KUNCI_PENYIMPANAN_PROYEK = "spk-topsis:projects:v1";

export interface OpsiLocalStorageRepository {
  storage?: Storage;
  kunci?: string;
  sekarang?: () => Date;
  buatId?: () => string;
}

interface PelangganDaftar {
  onData: (daftar: Proyek[]) => void;
  onError?: (galat: Error) => void;
}

interface PelangganProyek {
  id: string;
  onData: (proyek: Proyek | null) => void;
  onError?: (galat: Error) => void;
}

function sebagaiGalat(nilai: unknown): Error {
  return nilai instanceof Error ? nilai : new Error(String(nilai));
}

function apakahObjek(nilai: unknown): nilai is Record<string, unknown> {
  return typeof nilai === "object" && nilai !== null;
}

function apakahProyek(nilai: unknown): nilai is Proyek {
  if (!apakahObjek(nilai)) return false;
  return (
    typeof nilai.id === "string" &&
    typeof nilai.nama === "string" &&
    typeof nilai.deskripsi === "string" &&
    Array.isArray(nilai.kriteria) &&
    Array.isArray(nilai.alternatif) &&
    typeof nilai.dibuatPada === "string" &&
    typeof nilai.diperbaruiPada === "string"
  );
}

function urutkanProyek(daftar: Proyek[]): Proyek[] {
  return [...daftar].sort((a, b) => {
    const waktu = b.diperbaruiPada.localeCompare(a.diperbaruiPada);
    if (waktu !== 0) return waktu;
    return a.id.localeCompare(b.id);
  });
}

function ambilStorageBrowser(): Storage {
  if (typeof window === "undefined") {
    throw new Error("Penyimpanan lokal hanya tersedia di browser.");
  }
  return window.localStorage;
}

export class LocalStorageRepository implements ProyekRepository {
  private readonly opsi: OpsiLocalStorageRepository;
  private readonly pelangganDaftar = new Set<PelangganDaftar>();
  private readonly pelangganProyek = new Set<PelangganProyek>();

  constructor(opsi: OpsiLocalStorageRepository = {}) {
    this.opsi = opsi;
  }

  private storage(): Storage {
    return this.opsi.storage ?? ambilStorageBrowser();
  }

  private kunci(): string {
    return this.opsi.kunci ?? KUNCI_PENYIMPANAN_PROYEK;
  }

  private sekarang(): Date {
    return (this.opsi.sekarang ?? (() => new Date()))();
  }

  private idBaru(): string {
    return (this.opsi.buatId ?? buatId)();
  }

  private bacaSemua(): Proyek[] {
    const mentah = this.storage().getItem(this.kunci());
    if (mentah === null) return [];

    let hasil: unknown;
    try {
      hasil = JSON.parse(mentah);
    } catch {
      throw new Error("Data proyek di penyimpanan lokal rusak dan tidak dapat dibaca.");
    }

    if (!Array.isArray(hasil) || !hasil.every(apakahProyek)) {
      throw new Error("Data proyek di penyimpanan lokal rusak dan tidak dapat dibaca.");
    }
    return hasil;
  }

  private tulisSemua(daftar: Proyek[]): void {
    this.storage().setItem(this.kunci(), JSON.stringify(daftar));
  }

  private kirimDaftar(pelanggan: PelangganDaftar): void {
    try {
      pelanggan.onData(urutkanProyek(this.bacaSemua()));
    } catch (galat) {
      pelanggan.onError?.(sebagaiGalat(galat));
    }
  }

  private kirimProyek(pelanggan: PelangganProyek): void {
    try {
      const proyek = this.bacaSemua().find((item) => item.id === pelanggan.id) ?? null;
      pelanggan.onData(proyek);
    } catch (galat) {
      pelanggan.onError?.(sebagaiGalat(galat));
    }
  }

  private beritahu(): void {
    for (const pelanggan of this.pelangganDaftar) {
      this.kirimDaftar(pelanggan);
    }
    for (const pelanggan of this.pelangganProyek) {
      this.kirimProyek(pelanggan);
    }
  }

  async daftar(): Promise<Proyek[]> {
    return urutkanProyek(this.bacaSemua());
  }

  async ambil(id: string): Promise<Proyek | null> {
    return this.bacaSemua().find((proyek) => proyek.id === id) ?? null;
  }

  async buat(input: ProyekInput): Promise<Proyek> {
    const proyek = buatProyekBaru(input, {
      id: this.idBaru(),
      sekarang: this.sekarang(),
    });
    const daftar = this.bacaSemua();
    this.tulisSemua([...daftar, proyek]);
    this.beritahu();
    return proyek;
  }

  async simpan(proyek: Proyek): Promise<Proyek> {
    const daftar = this.bacaSemua();
    const indeks = daftar.findIndex((item) => item.id === proyek.id);
    if (indeks === -1) {
      throw new Error("Proyek tidak ditemukan.");
    }

    const validasi = validasiProyek(proyek);
    if (!validasi.valid) {
      throw new Error(Object.values(validasi.errors)[0] ?? "Data proyek tidak valid.");
    }

    const tersimpan: Proyek = {
      ...proyek,
      nama: proyek.nama.trim(),
      deskripsi: (proyek.deskripsi ?? "").trim(),
      dibuatPada: daftar[indeks].dibuatPada,
      diperbaruiPada: this.sekarang().toISOString(),
    };

    const berikutnya = [...daftar];
    berikutnya[indeks] = tersimpan;
    this.tulisSemua(berikutnya);
    this.beritahu();
    return tersimpan;
  }

  async hapus(id: string): Promise<void> {
    const daftar = this.bacaSemua();
    const berikutnya = daftar.filter((proyek) => proyek.id !== id);
    if (berikutnya.length === daftar.length) return;
    this.tulisSemua(berikutnya);
    this.beritahu();
  }

  langgananDaftar(
    onData: (daftar: Proyek[]) => void,
    onError?: (galat: Error) => void,
  ): Unsubscribe {
    const pelanggan: PelangganDaftar = { onData, onError };
    this.pelangganDaftar.add(pelanggan);
    this.kirimDaftar(pelanggan);
    return () => {
      this.pelangganDaftar.delete(pelanggan);
    };
  }

  langgananProyek(
    id: string,
    onData: (proyek: Proyek | null) => void,
    onError?: (galat: Error) => void,
  ): Unsubscribe {
    const pelanggan: PelangganProyek = { id, onData, onError };
    this.pelangganProyek.add(pelanggan);
    this.kirimProyek(pelanggan);
    return () => {
      this.pelangganProyek.delete(pelanggan);
    };
  }
}
