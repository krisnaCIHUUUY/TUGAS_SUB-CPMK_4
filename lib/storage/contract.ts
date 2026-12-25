import { describe, expect, it } from "vitest";
import type { ProyekInput } from "@/lib/domain/proyek";
import type { ProyekRepository } from "./types";

export interface KonteksKontrak {
  repo: ProyekRepository;
  aturWaktu: (iso: string) => void;
}

export function ujiKontrakRepositori(
  nama: string,
  buatKonteks: () => KonteksKontrak,
) {
  describe(`kontrak repositori: ${nama}`, () => {
    it("mulai kosong tanpa data contoh", async () => {
      const { repo } = buatKonteks();
      await expect(repo.daftar()).resolves.toEqual([]);
    });

    it("membuat proyek dengan field default dan nama ter-trim", async () => {
      const { repo, aturWaktu } = buatKonteks();
      aturWaktu("2026-01-01T00:00:00.000Z");

      const proyek = await repo.buat({ nama: "  Proyek A  ", deskripsi: "  Desc  " });

      expect(proyek.nama).toBe("Proyek A");
      expect(proyek.deskripsi).toBe("Desc");
      expect(proyek.kriteria).toEqual([]);
      expect(proyek.alternatif).toEqual([]);
      expect(proyek.dibuatPada).toBe("2026-01-01T00:00:00.000Z");
      expect(proyek.diperbaruiPada).toBe("2026-01-01T00:00:00.000Z");
      expect(proyek.id).toBeTruthy();
      await expect(repo.ambil(proyek.id)).resolves.toEqual(proyek);
    });

    it("menolak nama proyek kosong", async () => {
      const { repo } = buatKonteks();
      await expect(repo.buat({ nama: "   " })).rejects.toThrow();
    });

    it("mengurutkan daftar dari diperbaruiPada terbaru", async () => {
      const { repo, aturWaktu } = buatKonteks();
      aturWaktu("2026-01-01T00:00:00.000Z");
      const pertama = await repo.buat({ nama: "Pertama" });
      aturWaktu("2026-01-02T00:00:00.000Z");
      const kedua = await repo.buat({ nama: "Kedua" });
      aturWaktu("2026-01-03T00:00:00.000Z");
      const ketiga = await repo.buat({ nama: "Ketiga" });

      expect((await repo.daftar()).map((p) => p.id)).toEqual([
        ketiga.id,
        kedua.id,
        pertama.id,
      ]);

      aturWaktu("2026-01-04T00:00:00.000Z");
      await repo.simpan({ ...pertama, nama: "Pertama Diubah" });

      const urutan = await repo.daftar();
      expect(urutan.map((p) => p.id)).toEqual([
        pertama.id,
        ketiga.id,
        kedua.id,
      ]);
      expect(urutan[0].nama).toBe("Pertama Diubah");
      expect(urutan[0].dibuatPada).toBe("2026-01-01T00:00:00.000Z");
      expect(urutan[0].diperbaruiPada).toBe("2026-01-04T00:00:00.000Z");
    });

    it("simpan memperbarui waktu dan mempertahankan dibuatPada", async () => {
      const { repo, aturWaktu } = buatKonteks();
      aturWaktu("2026-02-01T10:00:00.000Z");
      const proyek = await repo.buat({ nama: "A" });

      aturWaktu("2026-02-02T10:00:00.000Z");
      const tersimpan = await repo.simpan({ ...proyek, nama: "B", deskripsi: "Baru" });

      expect(tersimpan.nama).toBe("B");
      expect(tersimpan.deskripsi).toBe("Baru");
      expect(tersimpan.dibuatPada).toBe("2026-02-01T10:00:00.000Z");
      expect(tersimpan.diperbaruiPada).toBe("2026-02-02T10:00:00.000Z");
      await expect(repo.ambil(proyek.id)).resolves.toEqual(tersimpan);
    });

    it("simpan menolak id yang tidak ditemukan", async () => {
      const { repo } = buatKonteks();
      const palsu = {
        id: "tidak-ada",
        nama: "Palsu",
        deskripsi: "",
        kriteria: [],
        alternatif: [],
        dibuatPada: "2026-01-01T00:00:00.000Z",
        diperbaruiPada: "2026-01-01T00:00:00.000Z",
      };
      await expect(repo.simpan(palsu)).rejects.toThrow();
    });

    it("menghapus proyek", async () => {
      const { repo } = buatKonteks();
      const proyek = await repo.buat({ nama: "Akan dihapus" });
      await repo.hapus(proyek.id);
      await expect(repo.ambil(proyek.id)).resolves.toBeNull();
      await expect(repo.daftar()).resolves.toEqual([]);
    });

    it("langgananDaftar mengirim snapshot awal dan perubahan, lalu berhenti setelah unsubscribe", async () => {
      const { repo, aturWaktu } = buatKonteks();
      const snapshot: string[][] = [];
      const unsubscribe = repo.langgananDaftar((daftar) => {
        snapshot.push(daftar.map((p) => p.nama));
      });

      expect(snapshot).toEqual([[]]);

      aturWaktu("2026-01-01T00:00:00.000Z");
      const proyek = await repo.buat({ nama: "Satu" });
      expect(snapshot.at(-1)).toEqual(["Satu"]);

      aturWaktu("2026-01-02T00:00:00.000Z");
      await repo.simpan({ ...proyek, nama: "Satu Diubah" });
      expect(snapshot.at(-1)).toEqual(["Satu Diubah"]);

      await repo.hapus(proyek.id);
      expect(snapshot.at(-1)).toEqual([]);

      unsubscribe();
      await repo.buat({ nama: "Tidak terpantau" });
      expect(snapshot.at(-1)).toEqual([]);
    });

    it("langgananProyek mengirim proyek lalu null setelah dihapus", async () => {
      const { repo } = buatKonteks();
      const proyek = await repo.buat({ nama: "Dipantau" });
      const riwayat: Array<string | null> = [];
      const unsubscribe = repo.langgananProyek(proyek.id, (item) => {
        riwayat.push(item?.nama ?? null);
      });

      expect(riwayat).toEqual(["Dipantau"]);

      await repo.simpan({ ...proyek, nama: "Berubah" });
      expect(riwayat).toEqual(["Dipantau", "Berubah"]);

      await repo.hapus(proyek.id);
      expect(riwayat).toEqual(["Dipantau", "Berubah", null]);

      unsubscribe();
    });

    it("langganan proyek tak dikenal mengirim null", async () => {
      const { repo } = buatKonteks();
      const hasil: Array<string | null> = [];
      repo.langgananProyek("tidak-ada", (item) => {
        hasil.push(item?.id ?? null);
      });
      expect(hasil).toEqual([null]);
    });
  });
}

export const inputProyek = (nama: string): ProyekInput => ({ nama });
