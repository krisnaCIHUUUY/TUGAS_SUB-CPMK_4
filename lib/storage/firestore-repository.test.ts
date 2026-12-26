import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Firestore } from "firebase/firestore";
import { ujiKontrakRepositori } from "./contract";

const palsu = vi.hoisted(() => {
  interface SnapshotDokumen {
    id: string;
    exists: () => boolean;
    data: () => unknown;
  }

  interface SnapshotKoleksi {
    docs: SnapshotDokumen[];
  }

  interface RefKoleksi {
    jenis: "koleksi";
    path: string;
  }

  interface RefDokumen {
    jenis: "dokumen";
    id: string;
  }

  type Referensi = RefKoleksi | RefDokumen;

  interface Pendengar {
    onNext: (snapshot: SnapshotDokumen | SnapshotKoleksi) => void;
    onError?: (galat: unknown) => void;
  }

  const dokumen = new Map<string, unknown>();
  const pendengarKoleksi = new Set<Pendengar>();
  const pendengarDokumen = new Map<string, Set<Pendengar>>();
  let galatOperasiKode: string | null = null;

  function salin<T>(nilai: T): T {
    const teks = JSON.stringify(nilai);
    const hasil: unknown = JSON.parse(teks);
    return hasil as T;
  }

  function buatGalat(kode: string): Error {
    const galat = new Error("INTERNAL_DETAIL_RAHASIA") as Error & {
      code: string;
    };
    galat.code = kode;
    return galat;
  }

  function snapshotDokumen(id: string): SnapshotDokumen {
    const ada = dokumen.has(id);
    const data = dokumen.get(id);
    return {
      id,
      exists: () => ada,
      data: () => (ada ? salin(data) : undefined),
    };
  }

  function snapshotKoleksi(): SnapshotKoleksi {
    return {
      docs: [...dokumen.keys()].map((id) => snapshotDokumen(id)),
    };
  }

  function beritahuDokumen(id: string): void {
    const daftar = pendengarDokumen.get(id);
    if (daftar === undefined) return;
    const snapshot = snapshotDokumen(id);
    for (const pendengar of daftar) {
      pendengar.onNext(snapshot);
    }
  }

  function beritahuKoleksi(): void {
    const snapshot = snapshotKoleksi();
    for (const pendengar of pendengarKoleksi) {
      pendengar.onNext(snapshot);
    }
  }

  function periksaGalatOperasi(): void {
    if (galatOperasiKode !== null) {
      throw buatGalat(galatOperasiKode);
    }
  }

  return {
    api: {
      collection(_db: unknown, nama: string): RefKoleksi {
        return { jenis: "koleksi", path: nama };
      },
      doc(_db: unknown, ...bagian: string[]): RefDokumen {
        return {
          jenis: "dokumen",
          id: bagian[bagian.length - 1] ?? "",
        };
      },
      async getDoc(ref: RefDokumen): Promise<SnapshotDokumen> {
        periksaGalatOperasi();
        return snapshotDokumen(ref.id);
      },
      async getDocs(): Promise<SnapshotKoleksi> {
        periksaGalatOperasi();
        return snapshotKoleksi();
      },
      async setDoc(ref: RefDokumen, data: unknown): Promise<void> {
        periksaGalatOperasi();
        dokumen.set(ref.id, salin(data));
        beritahuDokumen(ref.id);
        beritahuKoleksi();
      },
      async deleteDoc(ref: RefDokumen): Promise<void> {
        periksaGalatOperasi();
        dokumen.delete(ref.id);
        beritahuDokumen(ref.id);
        beritahuKoleksi();
      },
      onSnapshot(
        ref: Referensi,
        onNext: (snapshot: SnapshotDokumen | SnapshotKoleksi) => void,
        onError?: (galat: unknown) => void,
      ): () => void {
        const pendengar: Pendengar = { onNext, onError };
        if (ref.jenis === "koleksi") {
          pendengarKoleksi.add(pendengar);
          onNext(snapshotKoleksi());
          return () => {
            pendengarKoleksi.delete(pendengar);
          };
        }

        const daftar = pendengarDokumen.get(ref.id) ?? new Set<Pendengar>();
        daftar.add(pendengar);
        pendengarDokumen.set(ref.id, daftar);
        onNext(snapshotDokumen(ref.id));
        return () => {
          daftar.delete(pendengar);
          if (daftar.size === 0) {
            pendengarDokumen.delete(ref.id);
          }
        };
      },
      getFirestore(): never {
        throw new Error("getFirestore palsu tidak boleh dipanggil di tes.");
      },
    },
    reset(): void {
      dokumen.clear();
      pendengarKoleksi.clear();
      pendengarDokumen.clear();
      galatOperasiKode = null;
    },
    aturGalatOperasi(kode: string | null): void {
      galatOperasiKode = kode;
    },
    simpanMentah(id: string, data: unknown): void {
      dokumen.set(id, salin(data));
    },
    dataMentah(id: string): unknown {
      if (!dokumen.has(id)) return undefined;
      return salin(dokumen.get(id));
    },
    semuaId(): string[] {
      return [...dokumen.keys()];
    },
    picuGalatLangganan(kode: string): void {
      const galat = buatGalat(kode);
      for (const pendengar of pendengarKoleksi) {
        pendengar.onError?.(galat);
      }
      for (const daftar of pendengarDokumen.values()) {
        for (const pendengar of daftar) {
          pendengar.onError?.(galat);
        }
      }
    },
  };
});

vi.mock("firebase/firestore", () => palsu.api);

import {
  FirestoreRepository,
  KOLEKSI_PROYEK,
  pesanGalatFirestore,
} from "./firestore-repository";
import type { Proyek } from "@/lib/domain/proyek";

const dbPalsu = {} as unknown as Firestore;
let waktuSekarang = "2026-01-01T00:00:00.000Z";

function buatKonteks(buatId?: () => string) {
  return {
    repo: new FirestoreRepository({
      db: dbPalsu,
      sekarang: () => new Date(waktuSekarang),
      buatId,
    }),
    aturWaktu: (iso: string) => {
      waktuSekarang = iso;
    },
  };
}

ujiKontrakRepositori("Firestore", () => {
  palsu.reset();
  waktuSekarang = "2026-01-01T00:00:00.000Z";
  return buatKonteks();
});

function proyekContoh(id: string, ubah: Partial<Proyek> = {}): Proyek {
  return {
    id,
    nama: "Proyek Contoh",
    deskripsi: "Deskripsi",
    kriteria: [
      { id: "k1", nama: "Harga", tipe: "cost", bobot: 0.6 },
      { id: "k2", nama: "Kualitas", tipe: "benefit", bobot: 0.4 },
    ],
    alternatif: [
      { id: "s1", nama: "Supplier A", nilai: { k1: 1000, k2: 8 } },
      { id: "s2", nama: "Supplier B", nilai: { k1: 1200 } },
    ],
    dibuatPada: "2026-01-01T00:00:00.000Z",
    diperbaruiPada: "2026-01-01T00:00:00.000Z",
    ...ubah,
  };
}

describe("FirestoreRepository", () => {
  beforeEach(() => {
    palsu.reset();
    waktuSekarang = "2026-01-01T00:00:00.000Z";
  });

  it("memakai koleksi projects dan menulis dokumen utuh berbentuk sama dengan Mode Lokal", async () => {
    const { repo } = buatKonteks(() => "proyek-1");
    waktuSekarang = "2026-03-01T08:00:00.000Z";

    const proyek = await repo.buat({
      nama: "  Proyek Uji  ",
      deskripsi: "  Deskripsi  ",
    });

    expect(KOLEKSI_PROYEK).toBe("projects");
    const data = palsu.dataMentah("proyek-1");
    expect(data).toEqual({
      id: "proyek-1",
      nama: "Proyek Uji",
      deskripsi: "Deskripsi",
      kriteria: [],
      alternatif: [],
      dibuatPada: "2026-03-01T08:00:00.000Z",
      diperbaruiPada: "2026-03-01T08:00:00.000Z",
    });

    const objek = data as Record<string, unknown>;
    expect(Object.keys(objek).sort()).toEqual([
      "alternatif",
      "deskripsi",
      "dibuatPada",
      "diperbaruiPada",
      "id",
      "kriteria",
      "nama",
    ]);
    expect(typeof objek.dibuatPada).toBe("string");
    expect(typeof objek.diperbaruiPada).toBe("string");
    expect(proyek).toEqual(data);
  });

  it("menyimpan kriteria dan alternatif lengkap dengan nilai sebagai angka", async () => {
    const { repo } = buatKonteks(() => "proyek-2");
    const awal = await repo.buat({ nama: "Awal" });
    const diperbarui = await repo.simpan(
      proyekContoh("proyek-2", {
        dibuatPada: awal.dibuatPada,
        diperbaruiPada: awal.diperbaruiPada,
      }),
    );

    expect(diperbarui).toEqual(
      proyekContoh("proyek-2", {
        dibuatPada: "2026-01-01T00:00:00.000Z",
        diperbaruiPada: "2026-01-01T00:00:00.000Z",
      }),
    );
    const data = palsu.dataMentah("proyek-2") as Record<string, unknown>;
    expect(data.kriteria).toEqual([
      { id: "k1", nama: "Harga", tipe: "cost", bobot: 0.6 },
      { id: "k2", nama: "Kualitas", tipe: "benefit", bobot: 0.4 },
    ]);
    expect(data.alternatif).toEqual([
      { id: "s1", nama: "Supplier A", nilai: { k1: 1000, k2: 8 } },
      { id: "s2", nama: "Supplier B", nilai: { k1: 1200 } },
    ]);
  });

  it("mengambil id proyek dari id dokumen, bukan dari field id data", async () => {
    const { repo } = buatKonteks();
    const data = {
      ...proyekContoh("diabaikan"),
      id: "id-lain-di-data",
    };
    palsu.simpanMentah("dokumen-9", data);

    const hasil = await repo.ambil("dokumen-9");
    expect(hasil?.id).toBe("dokumen-9");
    expect(hasil?.nama).toBe("Proyek Contoh");
  });

  it("tidak memutasi objek masukan saat simpan", async () => {
    const { repo } = buatKonteks(() => "proyek-3");
    const awal = await repo.buat({ nama: "Awal" });
    waktuSekarang = "2026-04-01T10:00:00.000Z";
    const masukan = proyekContoh("proyek-3", {
      nama: "  Nama Baru  ",
      deskripsi: "  Desk baru  ",
      dibuatPada: awal.dibuatPada,
      diperbaruiPada: awal.diperbaruiPada,
    });
    const salinanAwal = JSON.parse(JSON.stringify(masukan)) as Proyek;

    const tersimpan = await repo.simpan(masukan);

    expect(masukan).toEqual(salinanAwal);
    expect(tersimpan.nama).toBe("Nama Baru");
    expect(tersimpan.deskripsi).toBe("Desk baru");
    expect(tersimpan.dibuatPada).toBe("2026-01-01T00:00:00.000Z");
    expect(tersimpan.diperbaruiPada).toBe("2026-04-01T10:00:00.000Z");
  });

  it("mengurutkan daftar dengan tie-breaker id menaik", async () => {
    const { repo } = buatKonteks();
    const waktuSama = "2026-02-02T00:00:00.000Z";
    palsu.simpanMentah(
      "b",
      proyekContoh("b", { nama: "B", diperbaruiPada: waktuSama }),
    );
    palsu.simpanMentah(
      "a",
      proyekContoh("a", { nama: "A", diperbaruiPada: waktuSama }),
    );
    palsu.simpanMentah(
      "c",
      proyekContoh("c", {
        nama: "C",
        diperbaruiPada: "2026-03-03T00:00:00.000Z",
      }),
    );

    const daftar = await repo.daftar();
    expect(daftar.map((item) => item.id)).toEqual(["c", "a", "b"]);
  });

  it("menolak snapshot daftar dan dokumen yang bentuknya tidak valid", async () => {
    const { repo } = buatKonteks();
    const contoh = proyekContoh("rusak");
    const dataTidakValid: unknown[] = [
      null,
      "bukan objek",
      [],
      { ...contoh, nama: 123 },
      { ...contoh, deskripsi: undefined },
      {
        ...contoh,
        kriteria: [{ id: "k1", nama: "Harga", tipe: "benefit", bobot: 0 }],
      },
      {
        ...contoh,
        kriteria: [{ id: "k1", nama: "Harga", tipe: "lain", bobot: 1 }],
      },
      {
        ...contoh,
        kriteria: [{ id: 1, nama: "Harga", tipe: "benefit", bobot: 1 }],
      },
      {
        ...contoh,
        kriteria: [{ id: "k1", nama: "Harga", tipe: "benefit", bobot: -1 }],
      },
      {
        ...contoh,
        kriteria: [{ id: "k1", nama: "Harga", tipe: "benefit", bobot: Number.POSITIVE_INFINITY }],
      },
      {
        ...contoh,
        alternatif: [{ id: "s1", nama: "A", nilai: { k1: -1 } }],
      },
      {
        ...contoh,
        alternatif: [{ id: "s1", nama: "A", nilai: { k1: "5" } }],
      },
      {
        ...contoh,
        alternatif: [{ id: "s1", nama: "A", nilai: null }],
      },
      {
        ...contoh,
        alternatif: [{ id: "s1", nilai: {} }],
      },
      { ...contoh, dibuatPada: 5 },
      { ...contoh, diperbaruiPada: null },
    ];

    for (const [indeks, data] of dataTidakValid.entries()) {
      palsu.reset();
      palsu.simpanMentah("rusak", data);
      await expect(repo.ambil("rusak")).rejects.toThrow(/tidak valid|rusak/i);
      await expect(repo.daftar()).rejects.toThrow(/tidak valid|rusak/i);

      let galatDaftar: string | null = null;
      let dataDaftarTerpanggil = false;
      repo.langgananDaftar(
        () => {
          dataDaftarTerpanggil = true;
        },
        (galat) => {
          galatDaftar = galat.message;
        },
      );
      expect(dataDaftarTerpanggil, `kasus daftar #${indeks}`).toBe(false);
      expect(galatDaftar).toMatch(/tidak valid|rusak/i);

      let galatProyek: string | null = null;
      let dataProyekTerpanggil = false;
      repo.langgananProyek(
        "rusak",
        () => {
          dataProyekTerpanggil = true;
        },
        (galat) => {
          galatProyek = galat.message;
        },
      );
      expect(dataProyekTerpanggil, `kasus proyek #${indeks}`).toBe(false);
      expect(galatProyek).toMatch(/tidak valid|rusak/i);
    }
  });

  it("menolak data tersimpan yang rusak saat simpan tanpa menimpa dokumen", async () => {
    const { repo } = buatKonteks();
    palsu.simpanMentah("rusak", {
      nama: "Rusak",
      deskripsi: "",
      kriteria: [],
      alternatif: [],
      dibuatPada: 1,
      diperbaruiPada: 2,
    });

    await expect(repo.simpan(proyekContoh("rusak"))).rejects.toThrow(
      /tidak valid|rusak/i,
    );
    const data = palsu.dataMentah("rusak") as Record<string, unknown>;
    expect(data.nama).toBe("Rusak");
  });

  it("menolak struktur proyek tidak valid saat simpan", async () => {
    const { repo } = buatKonteks(() => "proyek-4");
    await repo.buat({ nama: "Awal" });
    const rusak = proyekContoh("proyek-4", {
      kriteria: [{ id: "k1", nama: "Harga", tipe: "cost", bobot: Number.NaN }],
    });

    await expect(repo.simpan(rusak)).rejects.toThrow(/tidak valid/i);
    const data = palsu.dataMentah("proyek-4") as Record<string, unknown>;
    expect(data.kriteria).toEqual([]);
  });

  it("memetakan galat Firestore permission-denied dan unavailable ke pesan Indonesia", async () => {
    const { repo } = buatKonteks();
    palsu.aturGalatOperasi("permission-denied");

    await expect(repo.daftar()).rejects.toThrow(/Akses ke Cloud Firestore ditolak/);
    await expect(repo.ambil("x")).rejects.toThrow(/akun pemilik/);
    await expect(repo.buat({ nama: "A" })).rejects.toThrow(/Cloud Firestore/);
    await expect(repo.hapus("x")).rejects.toThrow(/Cloud Firestore/);

    palsu.reset();
    palsu.aturGalatOperasi("firestore/unavailable");
    const galat = await repo.daftar().catch((e: unknown) => e);
    expect(galat).toBeInstanceOf(Error);
    const pesan = (galat as Error).message;
    expect(pesan).toMatch(/Tidak dapat terhubung ke Cloud Firestore/);
    expect(pesan).toMatch(/koneksi/i);
    expect(pesan).not.toMatch(/INTERNAL_DETAIL_RAHASIA/);
  });

  it("memetakan seluruh kode galat Firestore yang diwajibkan", () => {
    const kodeDanPola: Array<[string, RegExp]> = [
      ["permission-denied", /Akses ke Cloud Firestore ditolak/],
      ["unauthenticated", /tidak terautentikasi.*akun pemilik/i],
      ["unavailable", /Tidak dapat terhubung.*koneksi/i],
      ["deadline-exceeded", /koneksi/i],
      ["not-found", /tidak ditemukan di Cloud Firestore/],
      ["resource-exhausted", /Batas penggunaan Cloud Firestore/],
      ["failed-precondition", /Prasyarat|disiapkan|tidak dapat dijalankan/i],
      ["invalid-argument", /tidak valid/],
    ];

    for (const [kode, pola] of kodeDanPola) {
      for (const kodeDenganPrefiks of [kode, `firestore/${kode}`]) {
        const galat = Object.assign(new Error("detail internal"), {
          code: kodeDenganPrefiks,
        });
        const pesan = pesanGalatFirestore(galat);
        expect(pesan).toMatch(pola);
        expect(pesan).not.toMatch(/detail internal/);
      }
    }

    expect(pesanGalatFirestore(new Error("detail internal"))).toMatch(
      /Cloud Firestore/,
    );
    expect(pesanGalatFirestore("bukan error")).toMatch(/Cloud Firestore/);
    expect(pesanGalatFirestore(null)).toMatch(/Cloud Firestore/);
  });

  it("memetakan galat pada callback langganan ke pesan Indonesia", () => {
    const { repo } = buatKonteks();
    const galatDaftar: string[] = [];
    const galatProyek: string[] = [];

    const lepasDaftar = repo.langgananDaftar(
      () => {},
      (galat) => {
        galatDaftar.push(galat.message);
      },
    );
    const lepasProyek = repo.langgananProyek(
      "tidak-ada",
      () => {},
      (galat) => {
        galatProyek.push(galat.message);
      },
    );

    palsu.picuGalatLangganan("unavailable");
    expect(galatDaftar.at(-1)).toMatch(/Tidak dapat terhubung ke Cloud Firestore/);
    expect(galatProyek.at(-1)).toMatch(/Tidak dapat terhubung ke Cloud Firestore/);

    lepasDaftar();
    lepasProyek();
  });

  it("menolak id dokumen yang tidak valid untuk semua operasi", async () => {
    const { repo } = buatKonteks(() => "proyek-valid");
    await repo.buat({ nama: "Aman" });
    const idTidakValid = ["", "   ", "a/b", ".", "..", "a.b"];

    for (const id of idTidakValid) {
      await expect(repo.ambil(id)).resolves.toBeNull();
      await expect(repo.hapus(id)).resolves.toBeUndefined();
      await expect(repo.simpan(proyekContoh(id))).rejects.toThrow(
        "Proyek tidak ditemukan.",
      );

      const hasil: Array<string | null> = [];
      const lepas = repo.langgananProyek(id, (proyek) => {
        hasil.push(proyek?.id ?? null);
      });
      expect(hasil).toEqual([null]);
      expect(() => lepas()).not.toThrow();
    }

    expect(palsu.semuaId()).toEqual(["proyek-valid"]);
  });

  it("menolak id tidak valid saat membuat proyek", async () => {
    for (const idBuruk of ["", "a/b", "..", "a.b"]) {
      palsu.reset();
      const { repo } = buatKonteks(() => idBuruk);
      await expect(repo.buat({ nama: "Proyek" })).rejects.toThrow(
        /ID proyek tidak valid/,
      );
      expect(palsu.semuaId()).toEqual([]);
    }
  });

  it("menolak nama kosong dengan pesan validasi domain, bukan galat Firestore generik", async () => {
    const { repo } = buatKonteks(() => "proyek-5");
    await expect(repo.buat({ nama: "   " })).rejects.toThrow(
      "Nama proyek wajib diisi.",
    );
    expect(palsu.semuaId()).toEqual([]);

    await repo.buat({ nama: "Ada" });
    await expect(
      repo.simpan(proyekContoh("proyek-5", { nama: "   " })),
    ).rejects.toThrow("Nama proyek wajib diisi.");
  });

  it("hapus bersifat idempoten dan tidak menghapus dokumen lain", async () => {
    const { repo } = buatKonteks(() => "proyek-6");
    await repo.buat({ nama: "Satu" });
    await expect(repo.hapus("tidak-ada")).resolves.toBeUndefined();
    await expect(repo.hapus("proyek-6")).resolves.toBeUndefined();
    await expect(repo.hapus("proyek-6")).resolves.toBeUndefined();
    expect(palsu.semuaId()).toEqual([]);

    palsu.simpanMentah("lain", proyekContoh("lain"));
    await repo.hapus("proyek-6");
    expect(palsu.semuaId()).toEqual(["lain"]);
  });
});
