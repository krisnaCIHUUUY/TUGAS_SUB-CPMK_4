import { beforeEach, describe, expect, it } from "vitest";
import { ujiKontrakRepositori } from "./contract";
import {
  LocalStorageRepository,
  KUNCI_PENYIMPANAN_PROYEK,
} from "./local-storage-repository";

function buatStoragePalsu(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(kunci) {
      return data.get(kunci) ?? null;
    },
    key(indeks) {
      return [...data.keys()][indeks] ?? null;
    },
    removeItem(kunci) {
      data.delete(kunci);
    },
    setItem(kunci, nilai) {
      data.set(kunci, nilai);
    },
  };
}

let storage: Storage;
let waktuSekarang: string;

function buatKonteks() {
  return {
    repo: new LocalStorageRepository({
      storage,
      sekarang: () => new Date(waktuSekarang),
    }),
    aturWaktu: (iso: string) => {
      waktuSekarang = iso;
    },
  };
}

ujiKontrakRepositori("localStorage", () => {
  storage = buatStoragePalsu();
  waktuSekarang = "2026-01-01T00:00:00.000Z";
  return buatKonteks();
});

describe("LocalStorageRepository", () => {
  beforeEach(() => {
    storage = buatStoragePalsu();
    waktuSekarang = "2026-01-01T00:00:00.000Z";
  });

  it("mempertahankan data antarinstance (refresh)", async () => {
    const konteks1 = buatKonteks();
    const proyek = await konteks1.repo.buat({ nama: "Persisten" });

    const konteks2 = buatKonteks();
    await expect(konteks2.repo.ambil(proyek.id)).resolves.toMatchObject({
      nama: "Persisten",
    });
  });

  it("menolak data lokal yang rusak dan melaporkan galat ke pelanggan", async () => {
    storage.setItem(KUNCI_PENYIMPANAN_PROYEK, "{bukan json");
    const { repo } = buatKonteks();

    await expect(repo.daftar()).rejects.toThrow(/rusak/i);

    let galat: { pesan: string | null } = { pesan: null };
    repo.langgananDaftar(
      () => {},
      (e) => {
        galat = { pesan: e.message };
      },
    );
    expect(galat.pesan).toMatch(/rusak/i);
  });

  it("menolak bentuk data lokal yang tidak valid", async () => {
    storage.setItem(KUNCI_PENYIMPANAN_PROYEK, JSON.stringify({ hello: "world" }));
    const { repo } = buatKonteks();
    await expect(repo.daftar()).rejects.toThrow(/rusak/i);
  });
});
