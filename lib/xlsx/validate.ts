import {
  apakahBobotValid,
  apakahTipeKriteria,
} from "@/lib/domain/kriteria";
import type { TipeKriteria } from "@/lib/domain/proyek";
import type {
  DataImporXlsx,
  GridXlsx,
  HasilValidasiXlsx,
  KesalahanXlsx,
  KriteriaImpor,
  SupplierImpor,
} from "./types";

const POLA_ANGKA_DESIMAL =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

export function namaKolom(kolom: number): string {
  let sisa = kolom + 1;
  let hasil = "";
  while (sisa > 0) {
    const modulo = (sisa - 1) % 26;
    hasil = String.fromCharCode(65 + modulo) + hasil;
    sisa = Math.floor((sisa - 1) / 26);
  }
  return hasil;
}

export function alamatSel(kolom: number, baris: number): string {
  return `${namaKolom(kolom)}${baris + 1}`;
}

function apakahSelKosong(nilai: unknown): boolean {
  if (nilai === null || nilai === undefined) return true;
  if (typeof nilai === "string") return nilai.trim().length === 0;
  return false;
}

function bacaAngka(nilai: unknown): number | null {
  if (typeof nilai === "number") {
    return Number.isFinite(nilai) ? nilai : null;
  }
  if (typeof nilai === "string") {
    const bersih = nilai.trim();
    if (bersih.length === 0 || !POLA_ANGKA_DESIMAL.test(bersih)) return null;
    const angka = Number(bersih);
    return Number.isFinite(angka) ? angka : null;
  }
  return null;
}

type HasilBacaNama =
  | { status: "kosong" }
  | { status: "teks"; nilai: string }
  | { status: "bukanTeks" };

function bacaNamaSel(nilai: unknown): HasilBacaNama {
  if (nilai === null || nilai === undefined) return { status: "kosong" };
  if (typeof nilai !== "string") return { status: "bukanTeks" };
  const bersih = nilai.trim();
  if (bersih.length === 0) return { status: "kosong" };
  return { status: "teks", nilai: bersih };
}

function kunciNama(nama: string): string {
  return nama.trim().toLowerCase();
}

interface KesalahanInternal {
  baris: number;
  kolom: number;
  pesan: string;
}

interface KolomKriteria {
  kolom: number;
  nama: string | null;
  tipe: TipeKriteria | null;
  bobot: number | null;
}

interface SupplierMentah {
  nama: string | null;
  baris: number;
  nilai: Array<number | undefined>;
}

export function validasiGridXlsx(grid: GridXlsx): HasilValidasiXlsx {
  const pesanTanpaKriteria = {
    sel: "B1",
    pesan:
      "nama kriteria wajib diisi. Sheet pertama harus memiliki minimal satu kriteria mulai kolom B baris 1",
  };

  if (!Array.isArray(grid) || grid.length === 0) {
    return { valid: false, kesalahan: [pesanTanpaKriteria] };
  }

  let barisTerakhir = -1;
  for (let r = 0; r < grid.length; r += 1) {
    const baris = grid[r];
    if (Array.isArray(baris) && baris.some((sel) => !apakahSelKosong(sel))) {
      barisTerakhir = r;
    }
  }
  if (barisTerakhir === -1) {
    return { valid: false, kesalahan: [pesanTanpaKriteria] };
  }

  const barisJudul = Array.isArray(grid[0]) ? grid[0] : [];
  let kolomTerakhirHeader = -1;
  for (let c = 1; c < barisJudul.length; c += 1) {
    if (!apakahSelKosong(barisJudul[c])) kolomTerakhirHeader = c;
  }
  if (kolomTerakhirHeader === -1) {
    return { valid: false, kesalahan: [pesanTanpaKriteria] };
  }

  const kesalahan: KesalahanInternal[] = [];
  const tambahKesalahan = (baris: number, kolom: number, pesan: string) => {
    kesalahan.push({ baris, kolom, pesan });
  };

  const kolomKriteria: KolomKriteria[] = [];
  const namaKriteriaTerpakai = new Set<string>();

  for (let c = 1; c <= kolomTerakhirHeader; c += 1) {
    const namaSel = bacaNamaSel(grid[0]?.[c]);
    let nama: string | null = null;
    if (namaSel.status === "kosong") {
      tambahKesalahan(0, c, "nama kriteria wajib diisi");
    } else if (namaSel.status === "bukanTeks") {
      tambahKesalahan(0, c, "nama kriteria harus berupa teks");
    } else {
      nama = namaSel.nilai;
      const kunci = kunciNama(nama);
      if (namaKriteriaTerpakai.has(kunci)) {
        tambahKesalahan(0, c, "nama kriteria sudah digunakan");
      } else {
        namaKriteriaTerpakai.add(kunci);
      }
    }

    const selTipe = grid[1]?.[c];
    const tipeTeks = typeof selTipe === "string" ? selTipe.trim() : null;
    let tipe: TipeKriteria | null = null;
    if (tipeTeks !== null && apakahTipeKriteria(tipeTeks)) {
      tipe = tipeTeks;
    } else {
      tambahKesalahan(1, c, "tipe harus benefit atau cost");
    }

    const selBobot = grid[2]?.[c];
    let bobot: number | null = null;
    if (apakahSelKosong(selBobot)) {
      tambahKesalahan(
        2,
        c,
        "bobot wajib diisi dan harus berupa angka lebih dari 0",
      );
    } else {
      const angka = bacaAngka(selBobot);
      if (angka === null || !apakahBobotValid(angka)) {
        tambahKesalahan(2, c, "bobot harus berupa angka lebih dari 0");
      } else {
        bobot = angka;
      }
    }

    kolomKriteria.push({ kolom: c, nama, tipe, bobot });
  }

  for (let r = 1; r <= barisTerakhir; r += 1) {
    const baris = Array.isArray(grid[r]) ? grid[r] : [];
    for (let c = kolomTerakhirHeader + 1; c < baris.length; c += 1) {
      if (!apakahSelKosong(baris[c])) {
        tambahKesalahan(
          r,
          c,
          "data di luar area kriteria yang didefinisikan header",
        );
      }
    }
  }

  const supplierMentah: SupplierMentah[] = [];
  const namaSupplierTerpakai = new Set<string>();

  for (let r = 3; r <= barisTerakhir; r += 1) {
    const baris = Array.isArray(grid[r]) ? grid[r] : [];
    const namaSel = bacaNamaSel(baris[0]);
    let nama: string | null = null;
    if (namaSel.status === "kosong") {
      tambahKesalahan(r, 0, "nama supplier wajib diisi");
    } else if (namaSel.status === "bukanTeks") {
      tambahKesalahan(r, 0, "nama supplier harus berupa teks");
    } else {
      nama = namaSel.nilai;
      const kunci = kunciNama(nama);
      if (namaSupplierTerpakai.has(kunci)) {
        tambahKesalahan(r, 0, "nama supplier sudah digunakan");
      } else {
        namaSupplierTerpakai.add(kunci);
      }
    }

    const nilai: Array<number | undefined> = [];
    for (const kolom of kolomKriteria) {
      const sel = baris[kolom.kolom];
      if (apakahSelKosong(sel)) {
        nilai.push(undefined);
        continue;
      }
      const angka = bacaAngka(sel);
      if (angka === null || angka < 0) {
        tambahKesalahan(
          r,
          kolom.kolom,
          "nilai harus berupa angka 0 atau lebih",
        );
        nilai.push(undefined);
      } else {
        nilai.push(angka);
      }
    }
    supplierMentah.push({ nama, baris: r, nilai });
  }

  if (kesalahan.length > 0) {
    const terurut = [...kesalahan].sort(
      (a, b) => a.baris - b.baris || a.kolom - b.kolom,
    );
    const daftar: KesalahanXlsx[] = terurut.map((item) => ({
      sel: alamatSel(item.kolom, item.baris),
      pesan: item.pesan,
    }));
    return { valid: false, kesalahan: daftar };
  }

  const kriteria: KriteriaImpor[] = kolomKriteria.map((kolom) => {
    if (kolom.nama === null || kolom.tipe === null || kolom.bobot === null) {
      throw new Error("Data kriteria tidak lengkap.");
    }
    return {
      nama: kolom.nama,
      tipe: kolom.tipe,
      bobot: kolom.bobot,
      kolom: kolom.kolom,
    };
  });

  const supplier: SupplierImpor[] = supplierMentah.map((item) => {
    if (item.nama === null) {
      throw new Error("Data supplier tidak lengkap.");
    }
    return { nama: item.nama, baris: item.baris, nilai: item.nilai };
  });

  const data: DataImporXlsx = { kriteria, supplier };
  return { valid: true, data };
}
