import { describe, expect, it } from "vitest";
import type { Proyek } from "../domain/proyek";
import { hitungTopsis, JUMLAH_LANGKAH_TOPSIS, type LangkahTopsis } from "./index";

function buatProyek(sebagian: Partial<Proyek>): Proyek {
  return {
    id: "p1",
    nama: "Proyek Uji",
    deskripsi: "",
    kriteria: [],
    alternatif: [],
    dibuatPada: "2026-01-01T00:00:00.000Z",
    diperbaruiPada: "2026-01-01T00:00:00.000Z",
    ...sebagian,
  };
}

const proyekAcuan: Proyek = buatProyek({
  kriteria: [
    { id: "k1", nama: "Kualitas", tipe: "benefit", bobot: 0.6 },
    { id: "k2", nama: "Harga", tipe: "cost", bobot: 0.4 },
  ],
  alternatif: [
    { id: "s1", nama: "Andini", nilai: { k1: 80, k2: 35 } },
    { id: "s2", nama: "Bintang", nilai: { k1: 70, k2: 30 } },
    { id: "s3", nama: "Cahaya", nilai: { k1: 90, k2: 50 } },
  ],
});

function teksTabel(langkah: LangkahTopsis): string[][] {
  return langkah.tabel.baris.map((baris) =>
    baris.sel.map((sel) => sel.teks),
  );
}

function siapkan(proyek: Proyek) {
  const hasil = hitungTopsis(proyek);
  if (!hasil.siap) {
    throw new Error("Hasil diharapkan siap.");
  }
  return hasil;
}

describe("hitungTopsis contoh acuan manual campuran benefit dan cost", () => {
  const hasil = siapkan(proyekAcuan);

  it("menghasilkan 8 langkah berurutan dengan rumus dan tabel", () => {
    expect(JUMLAH_LANGKAH_TOPSIS).toBe(8);
    expect(hasil.langkah).toHaveLength(8);
    expect(hasil.langkah.map((langkah) => langkah.nomor)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ]);
    expect(hasil.langkah.map((langkah) => langkah.judul)).toEqual([
      "Bobot Relatif",
      "Matriks Keputusan X",
      "Normalisasi Vektor R",
      "Matriks Berbobot Y",
      "Solusi Ideal A⁺ dan A⁻",
      "Jarak ke Solusi Ideal D⁺ dan D⁻",
      "Nilai Preferensi V",
      "Ranking Akhir",
    ]);
    for (const langkah of hasil.langkah) {
      expect(langkah.rumus.length).toBeGreaterThan(0);
      expect(langkah.tabel.baris.length).toBeGreaterThan(0);
      expect(langkah.tabel.kolom.length).toBeGreaterThan(0);
    }
    expect(hasil.ringkasan).toEqual({
      jumlahKriteria: 2,
      jumlahSupplier: 3,
      totalBobot: 1,
    });
    expect(hasil.peringatan).toEqual([]);
  });

  it("langkah 1: bobot relatif dan total B", () => {
    const langkah = hasil.langkah[0];
    expect(teksTabel(langkah)).toEqual([
      ["0.6000", "0.6000"],
      ["0.4000", "0.4000"],
    ]);
    expect(langkah.tabel.baris.map((baris) => baris.kepala)).toEqual([
      "Kualitas",
      "Harga",
    ]);
    expect(langkah.tabel.baris[0].sel[1].substitusi).toBe(
      "wⱼ = 0.6000 / 1.0000 = 0.6000",
    );
    expect(langkah.tabel.kaki).toEqual([
      { kepala: "Total B", sel: ["1.0000", "1.0000"] },
    ]);
  });

  it("langkah 2: matriks keputusan X dengan label tipe dan bobot", () => {
    const langkah = hasil.langkah[1];
    expect(teksTabel(langkah)).toEqual([
      ["80.0000", "35.0000"],
      ["70.0000", "30.0000"],
      ["90.0000", "50.0000"],
    ]);
    expect(langkah.tabel.kolom.map((kolom) => kolom.label)).toEqual([
      "Kualitas",
      "Harga",
    ]);
    expect(langkah.tabel.kolom.map((kolom) => kolom.tipe)).toEqual([
      "benefit",
      "cost",
    ]);
    expect(langkah.tabel.kolom[0].keterangan).toContain("0.6000");
    expect(langkah.tabel.baris[0].sel[0].substitusi).toBe("xᵢⱼ = 80.0000");
  });

  it("langkah 3: normalisasi R dengan substitusi angka", () => {
    const langkah = hasil.langkah[2];
    expect(teksTabel(langkah)).toEqual([
      ["0.5744", "0.5147"],
      ["0.5026", "0.4411"],
      ["0.6462", "0.7352"],
    ]);
    expect(langkah.tabel.kolom[0].keterangan).toContain("139.2839");
    expect(langkah.tabel.kolom[1].keterangan).toContain("68.0074");
    expect(langkah.tabel.baris[0].sel[0].substitusi).toBe(
      "rᵢⱼ = 80.0000 / √(80.0000² + 70.0000² + 90.0000²) = 0.5744",
    );
  });

  it("langkah 4: matriks berbobot Y", () => {
    const langkah = hasil.langkah[3];
    expect(teksTabel(langkah)).toEqual([
      ["0.3446", "0.2059"],
      ["0.3015", "0.1765"],
      ["0.3877", "0.2941"],
    ]);
    expect(langkah.tabel.baris[0].sel[0].substitusi).toBe(
      "yᵢⱼ = wⱼ · rᵢⱼ = 0.6000 · 0.5744 = 0.3446",
    );
  });

  it("langkah 5: solusi ideal A⁺ dan A⁻", () => {
    const langkah = hasil.langkah[4];
    expect(teksTabel(langkah)).toEqual([
      ["0.3877", "0.1765"],
      ["0.3015", "0.2941"],
    ]);
    expect(langkah.tabel.baris[0].kepala).toBe("A⁺");
    expect(langkah.tabel.baris[1].kepala).toBe("A⁻");
    expect(langkah.tabel.baris[0].sel[0].substitusi).toBe(
      "A⁺ⱼ = max(0.3446, 0.3015, 0.3877) = 0.3877",
    );
    expect(langkah.tabel.baris[0].sel[1].substitusi).toBe(
      "A⁺ⱼ = min(0.2059, 0.1765, 0.2941) = 0.1765",
    );
    expect(langkah.tabel.baris[1].sel[0].substitusi).toBe(
      "A⁻ⱼ = min(0.3446, 0.3015, 0.3877) = 0.3015",
    );
    expect(langkah.tabel.baris[1].sel[1].substitusi).toBe(
      "A⁻ⱼ = max(0.2059, 0.1765, 0.2941) = 0.2941",
    );
  });

  it("langkah 6: jarak D⁺ dan D⁻", () => {
    const langkah = hasil.langkah[5];
    expect(teksTabel(langkah)).toEqual([
      ["0.0522", "0.0982"],
      ["0.0862", "0.1176"],
      ["0.1176", "0.0862"],
    ]);
    expect(langkah.tabel.baris[0].sel[0].substitusi).toBe(
      "D⁺ᵢ = √((0.3446 − 0.3877)² + (0.2059 − 0.1765)²) = 0.0522",
    );
    expect(langkah.tabel.baris[0].sel[1].substitusi).toBe(
      "D⁻ᵢ = √((0.3446 − 0.3015)² + (0.2059 − 0.2941)²) = 0.0982",
    );
  });

  it("langkah 7: nilai preferensi V", () => {
    const langkah = hasil.langkah[6];
    expect(teksTabel(langkah)).toEqual([
      ["0.0522", "0.0982", "0.1503", "0.6531"],
      ["0.0862", "0.1176", "0.2038", "0.5772"],
      ["0.1176", "0.0862", "0.2038", "0.4228"],
    ]);
    expect(langkah.tabel.baris[0].sel[3].substitusi).toBe(
      "Vᵢ = D⁻ᵢ / (D⁺ᵢ + D⁻ᵢ) = 0.0982 / (0.0522 + 0.0982) = 0.6531",
    );
    expect(langkah.catatan).toEqual([]);
  });

  it("langkah 8 dan ranking: urut V menurun dengan peringkat 1 sampai 3", () => {
    const langkah = hasil.langkah[7];
    expect(langkah.tabel.baris.map((baris) => baris.kepala)).toEqual([
      "Andini",
      "Bintang",
      "Cahaya",
    ]);
    expect(teksTabel(langkah)).toEqual([
      ["1", "0.6531"],
      ["2", "0.5772"],
      ["3", "0.4228"],
    ]);
    expect(
      hasil.ranking.map((baris) => ({
        peringkat: baris.peringkat,
        nama: baris.nama,
        nilaiV: baris.nilaiV,
        seri: baris.seri,
      })),
    ).toEqual([
      { peringkat: 1, nama: "Andini", nilaiV: expect.closeTo(0.6531, 4), seri: false },
      { peringkat: 2, nama: "Bintang", nilaiV: expect.closeTo(0.5772, 4), seri: false },
      { peringkat: 3, nama: "Cahaya", nilaiV: expect.closeTo(0.4228, 4), seri: false },
    ]);
    expect(langkah.catatan).toEqual([]);
  });
});

describe("hitungTopsis kasus tepi", () => {
  it("tetap menormalkan bobot saat total B tidak sama dengan 1 dan memberi peringatan", () => {
    const hasil = siapkan({
      ...proyekAcuan,
      kriteria: [
        { id: "k1", nama: "Kualitas", tipe: "benefit", bobot: 3 },
        { id: "k2", nama: "Harga", tipe: "cost", bobot: 2 },
      ],
    });

    expect(teksTabel(hasil.langkah[0])).toEqual([
      ["3.0000", "0.6000"],
      ["2.0000", "0.4000"],
    ]);
    expect(hasil.langkah[0].tabel.kaki).toEqual([
      { kepala: "Total B", sel: ["5.0000", "1.0000"] },
    ]);
    expect(hasil.peringatan).toHaveLength(1);
    expect(hasil.peringatan[0].jenis).toBe("bobot");
    expect(hasil.peringatan[0].pesan).toContain("5.0000");
    expect(hasil.peringatan[0].pesan).toContain("wⱼ = bⱼ / B");
    expect(hasil.langkah[0].catatan).toEqual([hasil.peringatan[0].pesan]);
    expect(hasil.ranking.map((baris) => baris.nama)[0]).toBe("Andini");
  });

  it("tidak memberi peringatan total bobot selama selisih tidak melebihi 0.0001", () => {
    const dalamToleransi = siapkan({
      ...proyekAcuan,
      kriteria: [
        { id: "k1", nama: "Kualitas", tipe: "benefit", bobot: 0.50005 },
        { id: "k2", nama: "Harga", tipe: "cost", bobot: 0.5 },
      ],
    });
    expect(dalamToleransi.peringatan).toEqual([]);

    const luarToleransi = siapkan({
      ...proyekAcuan,
      kriteria: [
        { id: "k1", nama: "Kualitas", tipe: "benefit", bobot: 0.5002 },
        { id: "k2", nama: "Harga", tipe: "cost", bobot: 0.5 },
      ],
    });
    expect(luarToleransi.peringatan.map((item) => item.jenis)).toEqual([
      "bobot",
    ]);
  });

  it("menangani kolom nol dengan r = 0 dan peringatan yang menyebut nama kriteria", () => {
    const hasil = siapkan(
      buatProyek({
        kriteria: [
          { id: "k1", nama: "Kualitas", tipe: "benefit", bobot: 0.5 },
          { id: "k2", nama: "Kemasan", tipe: "benefit", bobot: 0.5 },
        ],
        alternatif: [
          { id: "s1", nama: "Alpha", nilai: { k1: 10, k2: 0 } },
          { id: "s2", nama: "Beta", nilai: { k1: 20, k2: 0 } },
        ],
      }),
    );

    expect(teksTabel(hasil.langkah[2])).toEqual([
      ["0.4472", "0.0000"],
      ["0.8944", "0.0000"],
    ]);
    expect(hasil.langkah[2].tabel.baris[0].sel[1].peringatan).toBe(true);
    expect(hasil.langkah[2].tabel.baris[0].sel[1].substitusi).toContain("nol");

    const peringatanKolom = hasil.peringatan.filter(
      (item) => item.jenis === "kolomNol",
    );
    expect(peringatanKolom).toHaveLength(1);
    expect(peringatanKolom[0].pesan).toContain("Kemasan");
    expect(hasil.langkah[2].catatan).toEqual([peringatanKolom[0].pesan]);

    expect(teksTabel(hasil.langkah[3])).toEqual([
      ["0.2236", "0.0000"],
      ["0.4472", "0.0000"],
    ]);
    expect(hasil.ranking).toHaveLength(2);
    expect(hasil.ranking[0].nama).toBe("Beta");
    expect(hasil.ranking[0].peringkat).toBe(1);
    expect(hasil.langkah[7].tabel.baris.every((baris) =>
      baris.sel.every((sel) => !sel.teks.includes("NaN")),
    )).toBe(true);
  });

  it("menetapkan V = 0 disertai catatan saat D⁺ + D⁻ = 0", () => {
    const hasil = siapkan(
      buatProyek({
        kriteria: [{ id: "k1", nama: "Kualitas", tipe: "benefit", bobot: 1 }],
        alternatif: [
          { id: "s1", nama: "Beta", nilai: { k1: 10 } },
          { id: "s2", nama: "Alpha", nilai: { k1: 10 } },
        ],
      }),
    );

    expect(teksTabel(hasil.langkah[5])).toEqual([
      ["0.0000", "0.0000"],
      ["0.0000", "0.0000"],
    ]);
    expect(teksTabel(hasil.langkah[6])).toEqual([
      ["0.0000", "0.0000", "0.0000", "0.0000"],
      ["0.0000", "0.0000", "0.0000", "0.0000"],
    ]);
    const selV = hasil.langkah[6].tabel.baris.map((baris) => baris.sel[3]);
    expect(selV.every((sel) => sel.peringatan)).toBe(true);
    expect(selV[0].substitusi).toBe("D⁺ᵢ + D⁻ᵢ = 0, maka Vᵢ = 0.0000");

    const peringatanNol = hasil.peringatan.filter(
      (item) => item.jenis === "preferensiNol",
    );
    expect(peringatanNol).toHaveLength(2);
    expect(peringatanNol.map((item) => item.pesan).join(" ")).toContain("Alpha");
    expect(peringatanNol.map((item) => item.pesan).join(" ")).toContain("Beta");
    expect(hasil.langkah[6].catatan).toEqual(
      peringatanNol.map((item) => item.pesan),
    );

    expect(hasil.ranking.map((baris) => baris.nama)).toEqual(["Alpha", "Beta"]);
    expect(hasil.ranking.map((baris) => baris.peringkat)).toEqual([1, 1]);
    expect(hasil.ranking.every((baris) => baris.nilaiV === 0)).toBe(true);
  });

  it("memberi peringkat kompetisi untuk V sama persis dan mengurutkan nama menaik", () => {
    const hasil = siapkan(
      buatProyek({
        kriteria: [{ id: "k1", nama: "Kualitas", tipe: "benefit", bobot: 1 }],
        alternatif: [
          { id: "s1", nama: "Zeta", nilai: { k1: 10 } },
          { id: "s2", nama: "Alpha", nilai: { k1: 10 } },
          { id: "s3", nama: "Mid", nilai: { k1: 5 } },
        ],
      }),
    );

    expect(
      hasil.ranking.map((baris) => ({
        nama: baris.nama,
        peringkat: baris.peringkat,
        seri: baris.seri,
      })),
    ).toEqual([
      { nama: "Alpha", peringkat: 1, seri: true },
      { nama: "Zeta", peringkat: 1, seri: true },
      { nama: "Mid", peringkat: 3, seri: false },
    ]);
    expect(teksTabel(hasil.langkah[7])).toEqual([
      ["1", "1.0000"],
      ["1", "1.0000"],
      ["3", "0.0000"],
    ]);
    expect(hasil.langkah[7].catatan[0]).toContain("peringkat kompetisi");
    expect(hasil.langkah[7].tabel.baris[0].sel[0].substitusi).toContain(
      "sama persis dengan Zeta",
    );
  });
});

describe("hitungTopsis prasyarat belum lengkap", () => {
  it("mengembalikan checklist tanpa ranking saat proyek kosong", () => {
    const hasil = hitungTopsis(buatProyek({}));
    expect(hasil.siap).toBe(false);
    expect(hasil.ranking).toBeNull();
    expect(hasil.langkah).toEqual([]);
    expect(hasil.peringatan).toEqual([]);
    expect(hasil.ringkasan).toBeNull();
    expect(hasil.prasyarat.siap).toBe(false);
    expect(hasil.prasyarat.kekurangan.map((item) => item.jenis)).toEqual([
      "kriteria",
      "supplier",
    ]);
    expect(hasil.prasyarat.kekurangan.map((item) => item.tujuanTab)).toEqual([
      "kriteria",
      "alternatif",
    ]);
  });

  it("mengembalikan checklist saat belum ada kriteria", () => {
    const hasil = hitungTopsis(
      buatProyek({
        alternatif: [{ id: "s1", nama: "Alpha", nilai: {} }],
      }),
    );
    expect(hasil.siap).toBe(false);
    expect(hasil.ranking).toBeNull();
    expect(hasil.langkah).toEqual([]);
    expect(hasil.prasyarat.kekurangan.map((item) => item.jenis)).toEqual([
      "kriteria",
    ]);
  });

  it("mengembalikan checklist saat belum ada supplier", () => {
    const hasil = hitungTopsis(
      buatProyek({
        kriteria: [
          { id: "k1", nama: "Kualitas", tipe: "benefit", bobot: 1 },
        ],
      }),
    );
    expect(hasil.siap).toBe(false);
    expect(hasil.ranking).toBeNull();
    expect(hasil.langkah).toEqual([]);
    expect(hasil.prasyarat.kekurangan.map((item) => item.jenis)).toEqual([
      "supplier",
    ]);
    expect(hasil.prasyarat.kekurangan[0].tujuanTab).toBe("alternatif");
  });

  it("mengembalikan checklist saat ada sel kosong atau nilai tidak valid", () => {
    const belumLengkap = hitungTopsis(
      buatProyek({
        kriteria: [
          { id: "k1", nama: "Kualitas", tipe: "benefit", bobot: 0.5 },
          { id: "k2", nama: "Harga", tipe: "cost", bobot: 0.5 },
        ],
        alternatif: [
          { id: "s1", nama: "Alpha", nilai: { k1: 10 } },
          { id: "s2", nama: "Beta", nilai: { k1: 20, k2: -1 } },
        ],
      }),
    );
    expect(belumLengkap.siap).toBe(false);
    expect(belumLengkap.ranking).toBeNull();
    expect(belumLengkap.langkah).toEqual([]);
    expect(belumLengkap.prasyarat.kekurangan).toHaveLength(1);
    expect(belumLengkap.prasyarat.kekurangan[0].jenis).toBe("nilai");
    expect(belumLengkap.prasyarat.jumlahSelKosong).toBe(2);
  });

  it("menolak bobot tidak valid tanpa menghitung ranking", () => {
    const hasil = hitungTopsis({
      ...proyekAcuan,
      kriteria: [
        { id: "k1", nama: "Kualitas", tipe: "benefit", bobot: 0 },
        { id: "k2", nama: "Harga", tipe: "cost", bobot: 1 },
      ],
    });
    expect(hasil.siap).toBe(false);
    expect(hasil.ranking).toBeNull();
    expect(hasil.langkah).toEqual([]);
    expect(hasil.prasyarat.kekurangan[0].judul).toBe(
      "Bobot kriteria tidak valid",
    );
    expect(hasil.prasyarat.kekurangan[0].tujuanTab).toBe("kriteria");
  });
});

describe("hitungTopsis performa 50 supplier x 20 kriteria", () => {
  it("selesai jauh di bawah ambang longgar tanpa membuat CI rapuh", () => {
    const kriteria = Array.from({ length: 20 }, (_, j) => ({
      id: `k${j}`,
      nama: `Kriteria ${j + 1}`,
      tipe: j % 2 === 0 ? ("benefit" as const) : ("cost" as const),
      bobot: 1,
    }));
    const alternatif = Array.from({ length: 50 }, (_, i) => {
      const nilai: Record<string, number> = {};
      kriteria.forEach((item, j) => {
        nilai[item.id] = ((i + 1) * (j + 3)) % 97 + 1;
      });
      return {
        id: `s${i}`,
        nama: `Supplier ${String(i + 1).padStart(2, "0")}`,
        nilai,
      };
    });
    const proyek = buatProyek({ kriteria, alternatif });

    const mulai = performance.now();
    const hasil = hitungTopsis(proyek);
    const durasiMs = performance.now() - mulai;

    // Target PRD di bawah 100 ms; ambang 1000 ms menjaga CI lambat tetap stabil.
    expect(durasiMs).toBeLessThan(1000);
    expect(hasil.siap).toBe(true);
    if (!hasil.siap) return;
    expect(hasil.langkah).toHaveLength(8);
    expect(hasil.ranking).toHaveLength(50);
    expect(hasil.ranking[0].peringkat).toBe(1);
    expect(hasil.ranking[49].peringkat).toBe(50);
  });
});
