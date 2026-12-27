import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  type DocumentSnapshot,
  type Firestore,
  type QuerySnapshot,
} from "firebase/firestore";
import { apakahBobotValid, apakahTipeKriteria } from "@/lib/domain/kriteria";
import {
  buatId,
  buatProyekBaru,
  validasiProyek,
  type Kriteria,
  type Proyek,
  type ProyekInput,
  type Supplier,
} from "@/lib/domain/proyek";
import { dapatkanDbFirebase } from "@/lib/firebase/client";
import type { ProyekRepository, Unsubscribe } from "./types";

export const KOLEKSI_PROYEK = "projects";

const PESAN_DATA_TIDAK_VALID =
  "Data proyek di Cloud Firestore tidak valid atau rusak dan tidak dapat dibaca.";
const PESAN_PROYEK_TIDAK_VALID = "Data proyek tidak valid.";
const PESAN_PROYEK_TIDAK_DITEMUKAN = "Proyek tidak ditemukan.";
const PESAN_ID_TIDAK_VALID = "ID proyek tidak valid.";
const PESAN_GALAT_FIRESTORE_UMUM =
  "Terjadi galat pada penyimpanan Cloud Firestore. Silakan coba lagi.";

const PESAN_GALAT_FIRESTORE = new Map<string, string>([
  [
    "permission-denied",
    "Akses ke Cloud Firestore ditolak. Pastikan Anda sudah masuk dengan akun Google yang berwenang.",
  ],
  [
    "unauthenticated",
    "Sesi akun Anda tidak terautentikasi di Cloud Firestore. Silakan masuk kembali dengan akun Google.",
  ],
  [
    "unavailable",
    "Tidak dapat terhubung ke Cloud Firestore. Periksa koneksi internet lalu coba lagi.",
  ],
  [
    "deadline-exceeded",
    "Koneksi ke Cloud Firestore terlalu lama merespons. Periksa koneksi internet lalu coba lagi.",
  ],
  [
    "not-found",
    "Data yang diminta tidak ditemukan di Cloud Firestore.",
  ],
  [
    "resource-exhausted",
    "Batas penggunaan Cloud Firestore tercapai. Tunggu beberapa saat lalu coba lagi.",
  ],
  [
    "failed-precondition",
    "Permintaan ke Cloud Firestore tidak dapat dijalankan. Pastikan database Cloud Firestore sudah disiapkan dengan benar.",
  ],
  [
    "invalid-argument",
    "Permintaan ke Cloud Firestore tidak valid. Muat ulang halaman lalu coba lagi.",
  ],
]);

function kodeGalatFirestore(galat: unknown): string | null {
  if (typeof galat !== "object" || galat === null) return null;
  if (!("code" in galat)) return null;
  const kode = galat.code;
  if (typeof kode !== "string" || kode.trim().length === 0) return null;
  return kode.trim().replace(/^firestore\//, "");
}

export function pesanGalatFirestore(galat: unknown): string {
  const kode = kodeGalatFirestore(galat);
  if (kode === null) return PESAN_GALAT_FIRESTORE_UMUM;
  return PESAN_GALAT_FIRESTORE.get(kode) ?? PESAN_GALAT_FIRESTORE_UMUM;
}

export interface OpsiFirestoreRepository {
  db?: Firestore;
  sekarang?: () => Date;
  buatId?: () => string;
}

type DokumenProyek = {
  id: string;
  nama: string;
  deskripsi: string;
  kriteria: Kriteria[];
  alternatif: Supplier[];
  dibuatPada: string;
  diperbaruiPada: string;
};

function apakahObjek(nilai: unknown): nilai is Record<string, unknown> {
  return typeof nilai === "object" && nilai !== null && !Array.isArray(nilai);
}

function apakahIdDokumenValid(id: unknown): id is string {
  if (typeof id !== "string") return false;
  if (id.trim().length === 0) return false;
  if (id.includes("/")) return false;
  if (id.includes(".")) return false;
  return true;
}

function apakahKriteria(nilai: unknown): nilai is Kriteria {
  if (!apakahObjek(nilai)) return false;
  return (
    typeof nilai.id === "string" &&
    typeof nilai.nama === "string" &&
    apakahTipeKriteria(nilai.tipe) &&
    apakahBobotValid(nilai.bobot)
  );
}

function apakahPetaNilai(nilai: unknown): nilai is Record<string, number> {
  if (!apakahObjek(nilai)) return false;
  return Object.values(nilai).every(
    (angka) =>
      typeof angka === "number" && Number.isFinite(angka) && angka >= 0,
  );
}

function apakahSupplier(nilai: unknown): nilai is Supplier {
  if (!apakahObjek(nilai)) return false;
  return (
    typeof nilai.id === "string" &&
    typeof nilai.nama === "string" &&
    apakahPetaNilai(nilai.nilai)
  );
}

function bacaKriteriaDaftar(nilai: unknown, pesan: string): Kriteria[] {
  if (!Array.isArray(nilai)) throw new Error(pesan);
  return nilai.map((item) => {
    if (!apakahKriteria(item)) throw new Error(pesan);
    return { id: item.id, nama: item.nama, tipe: item.tipe, bobot: item.bobot };
  });
}

function bacaSupplierDaftar(nilai: unknown, pesan: string): Supplier[] {
  if (!Array.isArray(nilai)) throw new Error(pesan);
  return nilai.map((item) => {
    if (!apakahSupplier(item)) throw new Error(pesan);
    return { id: item.id, nama: item.nama, nilai: { ...item.nilai } };
  });
}

function bacaProyekDariNilai(
  nilai: unknown,
  id: string,
  pesan: string,
): Proyek {
  if (!apakahObjek(nilai)) throw new Error(pesan);
  const { nama, deskripsi, kriteria, alternatif, dibuatPada, diperbaruiPada } =
    nilai;
  if (
    typeof nama !== "string" ||
    typeof deskripsi !== "string" ||
    typeof dibuatPada !== "string" ||
    typeof diperbaruiPada !== "string"
  ) {
    throw new Error(pesan);
  }
  return {
    id,
    nama,
    deskripsi,
    kriteria: bacaKriteriaDaftar(kriteria, pesan),
    alternatif: bacaSupplierDaftar(alternatif, pesan),
    dibuatPada,
    diperbaruiPada,
  };
}

function bacaProyekDariSnapshot(
  dokumen: { readonly id: string; data(): unknown },
): Proyek {
  return bacaProyekDariNilai(dokumen.data(), dokumen.id, PESAN_DATA_TIDAK_VALID);
}

function keDokumen(proyek: Proyek): DokumenProyek {
  return {
    id: proyek.id,
    nama: proyek.nama,
    deskripsi: proyek.deskripsi,
    kriteria: proyek.kriteria.map((kriteria) => ({
      id: kriteria.id,
      nama: kriteria.nama,
      tipe: kriteria.tipe,
      bobot: kriteria.bobot,
    })),
    alternatif: proyek.alternatif.map((supplier) => ({
      id: supplier.id,
      nama: supplier.nama,
      nilai: { ...supplier.nilai },
    })),
    dibuatPada: proyek.dibuatPada,
    diperbaruiPada: proyek.diperbaruiPada,
  };
}

function urutkanProyek(daftar: Proyek[]): Proyek[] {
  return [...daftar].sort((a, b) => {
    const waktu = b.diperbaruiPada.localeCompare(a.diperbaruiPada);
    if (waktu !== 0) return waktu;
    return a.id.localeCompare(b.id);
  });
}

function sebagaiGalat(nilai: unknown, pesan: string): Error {
  return nilai instanceof Error ? nilai : new Error(pesan);
}

export class FirestoreRepository implements ProyekRepository {
  private readonly opsi: OpsiFirestoreRepository;

  constructor(opsi: OpsiFirestoreRepository = {}) {
    this.opsi = opsi;
  }

  private db(): Firestore {
    return this.opsi.db ?? dapatkanDbFirebase();
  }

  private sekarang(): Date {
    return (this.opsi.sekarang ?? (() => new Date()))();
  }

  private idBaru(): string {
    return (this.opsi.buatId ?? buatId)();
  }

  async daftar(): Promise<Proyek[]> {
    const db = this.db();
    let potret: QuerySnapshot;
    try {
      potret = await getDocs(collection(db, KOLEKSI_PROYEK));
    } catch (galat) {
      throw new Error(pesanGalatFirestore(galat));
    }
    return urutkanProyek(potret.docs.map(bacaProyekDariSnapshot));
  }

  async ambil(id: string): Promise<Proyek | null> {
    if (!apakahIdDokumenValid(id)) return null;
    const db = this.db();
    let potret: DocumentSnapshot;
    try {
      potret = await getDoc(doc(db, KOLEKSI_PROYEK, id));
    } catch (galat) {
      throw new Error(pesanGalatFirestore(galat));
    }
    if (!potret.exists()) return null;
    return bacaProyekDariSnapshot(potret);
  }

  async buat(input: ProyekInput): Promise<Proyek> {
    const id = this.idBaru();
    if (!apakahIdDokumenValid(id)) {
      throw new Error(PESAN_ID_TIDAK_VALID);
    }

    const inputAman: ProyekInput = {
      nama: typeof input?.nama === "string" ? input.nama : "",
      deskripsi:
        typeof input?.deskripsi === "string" ? input.deskripsi : "",
    };
    const proyek = buatProyekBaru(inputAman, {
      id,
      sekarang: this.sekarang(),
    });

    const db = this.db();
    try {
      await setDoc(doc(db, KOLEKSI_PROYEK, proyek.id), keDokumen(proyek));
    } catch (galat) {
      throw new Error(pesanGalatFirestore(galat));
    }
    return proyek;
  }

  async simpan(proyek: Proyek): Promise<Proyek> {
    if (!apakahObjek(proyek) || !apakahIdDokumenValid(proyek.id)) {
      throw new Error(PESAN_PROYEK_TIDAK_DITEMUKAN);
    }
    const id = proyek.id;
    const db = this.db();

    let potret: DocumentSnapshot;
    try {
      potret = await getDoc(doc(db, KOLEKSI_PROYEK, id));
    } catch (galat) {
      throw new Error(pesanGalatFirestore(galat));
    }
    if (!potret.exists()) {
      throw new Error(PESAN_PROYEK_TIDAK_DITEMUKAN);
    }
    const lama = bacaProyekDariSnapshot(potret);

    const nama =
      typeof proyek.nama === "string" ? proyek.nama : "";
    const validasi = validasiProyek({ nama });
    if (!validasi.valid) {
      throw new Error(
        Object.values(validasi.errors)[0] ?? PESAN_PROYEK_TIDAK_VALID,
      );
    }

    const masuk = bacaProyekDariNilai(
      { ...proyek, deskripsi: proyek.deskripsi ?? "" },
      id,
      PESAN_PROYEK_TIDAK_VALID,
    );
    const tersimpan: Proyek = {
      ...masuk,
      nama: masuk.nama.trim(),
      deskripsi: masuk.deskripsi.trim(),
      dibuatPada: lama.dibuatPada,
      diperbaruiPada: this.sekarang().toISOString(),
    };

    try {
      await setDoc(doc(db, KOLEKSI_PROYEK, id), keDokumen(tersimpan));
    } catch (galat) {
      throw new Error(pesanGalatFirestore(galat));
    }
    return tersimpan;
  }

  async hapus(id: string): Promise<void> {
    if (!apakahIdDokumenValid(id)) return;
    const db = this.db();
    try {
      await deleteDoc(doc(db, KOLEKSI_PROYEK, id));
    } catch (galat) {
      throw new Error(pesanGalatFirestore(galat));
    }
  }

  langgananDaftar(
    onData: (daftar: Proyek[]) => void,
    onError?: (galat: Error) => void,
  ): Unsubscribe {
    const db = this.db();
    return onSnapshot(
      collection(db, KOLEKSI_PROYEK),
      (potret) => {
        try {
          const daftar = potret.docs.map(bacaProyekDariSnapshot);
          onData(urutkanProyek(daftar));
        } catch (galat) {
          onError?.(sebagaiGalat(galat, PESAN_DATA_TIDAK_VALID));
        }
      },
      (galat) => {
        onError?.(new Error(pesanGalatFirestore(galat)));
      },
    );
  }

  langgananProyek(
    id: string,
    onData: (proyek: Proyek | null) => void,
    onError?: (galat: Error) => void,
  ): Unsubscribe {
    if (!apakahIdDokumenValid(id)) {
      onData(null);
      return () => {};
    }
    const db = this.db();
    return onSnapshot(
      doc(db, KOLEKSI_PROYEK, id),
      (potret) => {
        if (!potret.exists()) {
          onData(null);
          return;
        }
        try {
          onData(bacaProyekDariSnapshot(potret));
        } catch (galat) {
          onError?.(sebagaiGalat(galat, PESAN_DATA_TIDAK_VALID));
        }
      },
      (galat) => {
        onError?.(new Error(pesanGalatFirestore(galat)));
      },
    );
  }
}
