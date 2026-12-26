import { hitungRingkasanBobot } from "../domain/bobot";
import {
  periksaPrasyaratPerhitungan,
  type HasilPrasyaratPerhitungan,
  type KekuranganPrasyarat,
} from "../domain/kelengkapan";
import type { Proyek, TipeKriteria } from "../domain/proyek";
import { formatEmpatDesimal } from "../format/angka";
import type {
  BarisRanking,
  HasilTopsis,
  HasilTopsisBelumSiap,
  KolomTabel,
  LangkahTopsis,
  PeringatanTopsis,
  SelTabel,
} from "./types";

export const JUMLAH_LANGKAH_TOPSIS = 8;
const BATAS_SUKU_SUBSTITUSI = 5;

function labelNama(nama: string): string {
  const bersih = nama.trim();
  return bersih.length > 0 ? bersih : "(tanpa nama)";
}

function labelTipe(tipe: TipeKriteria): string {
  return tipe === "benefit" ? "Benefit" : "Cost";
}

function format(nilai: number): string {
  return formatEmpatDesimal(nilai);
}

function daftarNilai(nilai: readonly number[]): string {
  const tampil = nilai
    .slice(0, BATAS_SUKU_SUBSTITUSI)
    .map((item) => format(item));
  return nilai.length > BATAS_SUKU_SUBSTITUSI
    ? `${tampil.join(", ")}, …`
    : tampil.join(", ");
}

function daftarKuadrat(nilai: readonly number[]): string {
  const tampil = nilai
    .slice(0, BATAS_SUKU_SUBSTITUSI)
    .map((item) => `${format(item)}²`);
  return nilai.length > BATAS_SUKU_SUBSTITUSI
    ? `${tampil.join(" + ")} + …`
    : tampil.join(" + ");
}

function daftarBedaKuadrat(
  nilai: readonly number[],
  ideal: readonly number[],
): string {
  const tampil = nilai
    .slice(0, BATAS_SUKU_SUBSTITUSI)
    .map(
      (item, indeks) =>
        `(${format(item)} − ${format(ideal[indeks] ?? 0)})²`,
    );
  return nilai.length > BATAS_SUKU_SUBSTITUSI
    ? `${tampil.join(" + ")} + …`
    : tampil.join(" + ");
}

function normaEuclid(nilai: readonly number[]): number {
  let hasil = 0;
  for (const item of nilai) {
    hasil = Math.hypot(hasil, item);
  }
  return hasil;
}

function ekstrem(nilai: readonly number[], ambilMaks: boolean): number {
  return nilai.reduce((terpilih, item) =>
    ambilMaks ? Math.max(terpilih, item) : Math.min(terpilih, item),
  );
}

function hasilBelumSiap(
  prasyarat: HasilPrasyaratPerhitungan,
): HasilTopsisBelumSiap {
  return {
    siap: false,
    prasyarat,
    peringatan: [],
    langkah: [],
    ranking: null,
    ringkasan: null,
  };
}

export function hitungTopsis(proyek: Proyek): HasilTopsis {
  const prasyarat = periksaPrasyaratPerhitungan(proyek);
  if (!prasyarat.siap) {
    return hasilBelumSiap(prasyarat);
  }

  const ringkasanBobot = hitungRingkasanBobot(proyek.kriteria);
  const totalBobot = ringkasanBobot.total;
  if (
    !ringkasanBobot.valid ||
    totalBobot === null ||
    !Number.isFinite(totalBobot) ||
    totalBobot <= 0
  ) {
    const kekurangan: KekuranganPrasyarat[] = [
      ...prasyarat.kekurangan,
      {
        jenis: "kriteria",
        judul: "Bobot kriteria tidak valid",
        detail:
          ringkasanBobot.pesanGalat ??
          "Perbaiki bobot kriteria agar bobot relatif dapat dihitung.",
        tujuanTab: "kriteria",
      },
    ];
    return hasilBelumSiap({ ...prasyarat, siap: false, kekurangan });
  }

  const kriteria = proyek.kriteria;
  const supplier = proyek.alternatif;
  const jumlahKriteria = kriteria.length;
  const jumlahSupplier = supplier.length;
  const bobotRelatif = kriteria.map((item) => item.bobot / totalBobot);

  const X: number[][] = supplier.map((item) =>
    kriteria.map((k) => item.nilai[k.id]),
  );
  const kolomX: number[][] = kriteria.map((_, j) =>
    X.map((baris) => baris[j]),
  );
  const normaKolom: number[] = kolomX.map((kolom) => normaEuclid(kolom));
  const R: number[][] = X.map((baris) =>
    baris.map((nilai, j) => {
      const norma = normaKolom[j];
      return norma === 0 ? 0 : nilai / norma;
    }),
  );
  const Y: number[][] = R.map((baris) =>
    baris.map((nilai, j) => bobotRelatif[j] * nilai),
  );
  const idealPositif: number[] = kriteria.map((item, j) => {
    const kolom = Y.map((baris) => baris[j]);
    return ekstrem(kolom, item.tipe === "benefit");
  });
  const idealNegatif: number[] = kriteria.map((item, j) => {
    const kolom = Y.map((baris) => baris[j]);
    return ekstrem(kolom, item.tipe === "cost");
  });
  const dPlus: number[] = Y.map((baris) =>
    normaEuclid(baris.map((nilai, j) => nilai - idealPositif[j])),
  );
  const dMinus: number[] = Y.map((baris) =>
    normaEuclid(baris.map((nilai, j) => nilai - idealNegatif[j])),
  );
  const penyebutV: number[] = dPlus.map(
    (plus, i) => plus + dMinus[i],
  );
  const nilaiV: number[] = penyebutV.map((penyebut, i) =>
    penyebut === 0 ? 0 : dMinus[i] / penyebut,
  );

  const peringatan: PeringatanTopsis[] = [];

  if (ringkasanBobot.peringatanTotal) {
    peringatan.push({
      jenis: "bobot",
      pesan: ringkasanBobot.peringatanTotal,
    });
  }

  const peringatanKolomNol: string[] = [];
  kriteria.forEach((item, j) => {
    if (normaKolom[j] === 0) {
      const pesan = `Kriteria "${labelNama(item.nama)}" memiliki seluruh nilai nol. Kolom tersebut dinormalisasi menjadi rᵢⱼ = 0.`;
      peringatanKolomNol.push(pesan);
      peringatan.push({ jenis: "kolomNol", pesan });
    }
  });

  const peringatanPreferensiNol: string[] = [];
  supplier.forEach((item, i) => {
    if (penyebutV[i] === 0) {
      const pesan = `D⁺ + D⁻ = 0 untuk supplier "${labelNama(item.nama)}", sehingga Vᵢ ditetapkan 0.`;
      peringatanPreferensiNol.push(pesan);
      peringatan.push({ jenis: "preferensiNol", pesan });
    }
  });

  const langkah1: LangkahTopsis = {
    nomor: 1,
    judul: "Bobot Relatif",
    rumus: "wⱼ = bⱼ / B, dengan B = Σⱼ bⱼ",
    keterangan:
      "Bobot mentah tiap kriteria dibagi total seluruh bobot agar bobot relatif dapat dipakai pada matriks berbobot.",
    tabel: {
      keterangan: "Tabel bobot mentah bⱼ dan bobot relatif wⱼ tiap kriteria",
      judulKolomBaris: "Kriteria",
      kolom: [
        { kunci: "bobot", label: "bⱼ", keterangan: "bobot mentah", rata: "kanan" },
        { kunci: "relatif", label: "wⱼ", keterangan: "bⱼ / B", rata: "kanan" },
      ],
      baris: kriteria.map((item, j) => {
        const w = bobotRelatif[j];
        return {
          kunci: item.id,
          kepala: labelNama(item.nama),
          subkepala: labelTipe(item.tipe),
          sel: [
            { teks: format(item.bobot) },
            {
              teks: format(w),
              substitusi: `wⱼ = ${format(item.bobot)} / ${format(totalBobot)} = ${format(w)}`,
            },
          ],
        };
      }),
      kaki: [
        {
          kepala: "Total B",
          sel: [
            format(totalBobot),
            format(bobotRelatif.reduce((jumlah, item) => jumlah + item, 0)),
          ],
        },
      ],
    },
    catatan: ringkasanBobot.peringatanTotal
      ? [ringkasanBobot.peringatanTotal]
      : [],
  };

  const kolomKriteria = (keterangan: (j: number) => string): KolomTabel[] =>
    kriteria.map((item, j) => ({
      kunci: item.id,
      label: labelNama(item.nama),
      tipe: item.tipe,
      keterangan: keterangan(j),
      rata: "kanan",
    }));

  const langkah2: LangkahTopsis = {
    nomor: 2,
    judul: "Matriks Keputusan X",
    rumus: "X = [xᵢⱼ], dengan i = 1..m supplier dan j = 1..n kriteria",
    keterangan:
      "Nilai asli tiap supplier untuk setiap kriteria sesuai urutan kolom proyek.",
    tabel: {
      keterangan:
        "Tabel matriks keputusan X berisi nilai tiap supplier untuk setiap kriteria",
      judulKolomBaris: "Supplier",
      kolom: kolomKriteria((j) => `b = ${format(kriteria[j].bobot)}`),
      baris: supplier.map((item, i) => ({
        kunci: item.id,
        kepala: labelNama(item.nama),
        sel: kriteria.map((_, j) => ({
          teks: format(X[i][j]),
          substitusi: `xᵢⱼ = ${format(X[i][j])}`,
        })),
      })),
    },
    catatan: [],
  };

  const langkah3: LangkahTopsis = {
    nomor: 3,
    judul: "Normalisasi Vektor R",
    rumus: "rᵢⱼ = xᵢⱼ / √(Σᵢ xᵢⱼ²)",
    keterangan:
      "Setiap kolom dibagi norma Euclidean kolomnya. Bila seluruh nilai kolom nol, rᵢⱼ kolom itu ditetapkan 0.",
    tabel: {
      keterangan:
        "Tabel matriks normalisasi R berisi nilai ternormalisasi tiap supplier per kriteria",
      judulKolomBaris: "Supplier",
      kolom: kolomKriteria(
        (j) => `b = ${format(kriteria[j].bobot)} · √Σx² = ${format(normaKolom[j])}`,
      ),
      baris: supplier.map((item, i) => ({
        kunci: item.id,
        kepala: labelNama(item.nama),
        sel: kriteria.map((_, j) => {
          const norm = normaKolom[j];
          const nilai = R[i][j];
          if (norm === 0) {
            return {
              teks: format(nilai),
              substitusi: "Penyebut kolom nol, maka rᵢⱼ = 0.0000",
              peringatan: true,
            };
          }
          return {
            teks: format(nilai),
            substitusi: `rᵢⱼ = ${format(X[i][j])} / √(${daftarKuadrat(kolomX[j])}) = ${format(nilai)}`,
          };
        }),
      })),
    },
    catatan: peringatanKolomNol,
  };

  const langkah4: LangkahTopsis = {
    nomor: 4,
    judul: "Matriks Berbobot Y",
    rumus: "yᵢⱼ = wⱼ · rᵢⱼ",
    keterangan:
      "Bobot relatif tiap kriteria mengalikan nilai normalisasi pada kolom yang sama.",
    tabel: {
      keterangan:
        "Tabel matriks berbobot Y berisi hasil kali bobot relatif dengan nilai normalisasi",
      judulKolomBaris: "Supplier",
      kolom: kolomKriteria((j) => `w = ${format(bobotRelatif[j])}`),
      baris: supplier.map((item, i) => ({
        kunci: item.id,
        kepala: labelNama(item.nama),
        sel: kriteria.map((_, j) => ({
          teks: format(Y[i][j]),
          substitusi: `yᵢⱼ = wⱼ · rᵢⱼ = ${format(bobotRelatif[j])} · ${format(R[i][j])} = ${format(Y[i][j])}`,
        })),
      })),
    },
    catatan: [],
  };

  const langkah5: LangkahTopsis = {
    nomor: 5,
    judul: "Solusi Ideal A⁺ dan A⁻",
    rumus:
      "A⁺ⱼ = maxᵢ yᵢⱼ untuk benefit dan minᵢ yᵢⱼ untuk cost; A⁻ⱼ kebalikannya",
    keterangan:
      "Solusi ideal positif memilih nilai terbaik tiap kriteria, sedangkan solusi ideal negatif memilih nilai terburuknya.",
    tabel: {
      keterangan:
        "Tabel solusi ideal positif A⁺ dan solusi ideal negatif A⁻ tiap kriteria",
      judulKolomBaris: "Solusi",
      kolom: kolomKriteria((j) => `b = ${format(kriteria[j].bobot)}`),
      baris: [
        {
          kunci: "a-plus",
          kepala: "A⁺",
          subkepala: "Solusi ideal positif",
          sel: kriteria.map((item, j) => ({
            teks: format(idealPositif[j]),
            substitusi: `A⁺ⱼ = ${item.tipe === "benefit" ? "max" : "min"}(${daftarNilai(Y.map((baris) => baris[j]))}) = ${format(idealPositif[j])}`,
          })),
        },
        {
          kunci: "a-minus",
          kepala: "A⁻",
          subkepala: "Solusi ideal negatif",
          sel: kriteria.map((item, j) => ({
            teks: format(idealNegatif[j]),
            substitusi: `A⁻ⱼ = ${item.tipe === "benefit" ? "min" : "max"}(${daftarNilai(Y.map((baris) => baris[j]))}) = ${format(idealNegatif[j])}`,
          })),
        },
      ],
    },
    catatan: [],
  };

  const langkah6: LangkahTopsis = {
    nomor: 6,
    judul: "Jarak ke Solusi Ideal D⁺ dan D⁻",
    rumus:
      "D⁺ᵢ = √(Σⱼ (yᵢⱼ − A⁺ⱼ)²) dan D⁻ᵢ = √(Σⱼ (yᵢⱼ − A⁻ⱼ)²)",
    keterangan:
      "Jarak Euclidean tiap supplier dihitung ke solusi ideal positif dan solusi ideal negatif.",
    tabel: {
      keterangan:
        "Tabel jarak Euclidean D⁺ dan D⁻ tiap supplier terhadap solusi ideal",
      judulKolomBaris: "Supplier",
      kolom: [
        { kunci: "d-plus", label: "D⁺ᵢ", keterangan: "jarak ke A⁺", rata: "kanan" },
        { kunci: "d-minus", label: "D⁻ᵢ", keterangan: "jarak ke A⁻", rata: "kanan" },
      ],
      baris: supplier.map((item, i) => ({
        kunci: item.id,
        kepala: labelNama(item.nama),
        sel: [
          {
            teks: format(dPlus[i]),
            substitusi: `D⁺ᵢ = √(${daftarBedaKuadrat(Y[i], idealPositif)}) = ${format(dPlus[i])}`,
          },
          {
            teks: format(dMinus[i]),
            substitusi: `D⁻ᵢ = √(${daftarBedaKuadrat(Y[i], idealNegatif)}) = ${format(dMinus[i])}`,
          },
        ],
      })),
    },
    catatan: [],
  };

  const langkah7: LangkahTopsis = {
    nomor: 7,
    judul: "Nilai Preferensi V",
    rumus: "Vᵢ = D⁻ᵢ / (D⁺ᵢ + D⁻ᵢ)",
    keterangan:
      "Semakin dekat supplier ke solusi ideal positif dan semakin jauh dari solusi ideal negatif, semakin tinggi nilai Vᵢ.",
    tabel: {
      keterangan:
        "Tabel nilai preferensi Vᵢ tiap supplier beserta jarak D⁺ dan D⁻",
      judulKolomBaris: "Supplier",
      kolom: [
        { kunci: "d-plus", label: "D⁺ᵢ", rata: "kanan" },
        { kunci: "d-minus", label: "D⁻ᵢ", rata: "kanan" },
        { kunci: "penyebut", label: "D⁺ᵢ + D⁻ᵢ", rata: "kanan" },
        { kunci: "v", label: "Vᵢ", rata: "kanan" },
      ],
      baris: supplier.map((item, i) => {
        const plus = dPlus[i];
        const minus = dMinus[i];
        const penyebut = penyebutV[i];
        const v = nilaiV[i];
        const selV: SelTabel =
          penyebut === 0
            ? {
                teks: format(v),
                substitusi: "D⁺ᵢ + D⁻ᵢ = 0, maka Vᵢ = 0.0000",
                peringatan: true,
              }
            : {
                teks: format(v),
                substitusi: `Vᵢ = D⁻ᵢ / (D⁺ᵢ + D⁻ᵢ) = ${format(minus)} / (${format(plus)} + ${format(minus)}) = ${format(v)}`,
              };
        return {
          kunci: item.id,
          kepala: labelNama(item.nama),
          peringatan: penyebut === 0,
          sel: [
            { teks: format(plus) },
            { teks: format(minus) },
            {
              teks: format(penyebut),
              substitusi: `D⁺ᵢ + D⁻ᵢ = ${format(plus)} + ${format(minus)} = ${format(penyebut)}`,
            },
            selV,
          ],
        };
      }),
    },
    catatan: peringatanPreferensiNol,
  };

  const urutan = supplier
    .map((item, indeks) => ({
      indeks,
      nama: labelNama(item.nama),
      nilaiV: nilaiV[indeks],
      dPlus: dPlus[indeks],
      dMinus: dMinus[indeks],
    }))
    .sort((a, b) => {
      if (a.nilaiV !== b.nilaiV) return a.nilaiV < b.nilaiV ? 1 : -1;
      return a.nama.localeCompare(b.nama, "id-ID");
    });

  const rankingSementara: BarisRanking[] = [];
  urutan.forEach((item, indeks) => {
    const sebelumnya =
      indeks > 0 ? rankingSementara[indeks - 1] : null;
    const peringkat =
      sebelumnya && sebelumnya.nilaiV === item.nilaiV
        ? sebelumnya.peringkat
        : indeks + 1;
    rankingSementara.push({
      peringkat,
      supplierId: supplier[item.indeks].id,
      nama: item.nama,
      nilaiV: item.nilaiV,
      dPlus: item.dPlus,
      dMinus: item.dMinus,
      seri: false,
    });
  });

  const jumlahPerNilai = new Map<number, number>();
  for (const item of rankingSementara) {
    jumlahPerNilai.set(item.nilaiV, (jumlahPerNilai.get(item.nilaiV) ?? 0) + 1);
  }
  const ranking: BarisRanking[] = rankingSementara.map((item) => ({
    ...item,
    seri: (jumlahPerNilai.get(item.nilaiV) ?? 0) > 1,
  }));
  const adaSeri = ranking.some((item) => item.seri);

  const langkah8: LangkahTopsis = {
    nomor: 8,
    judul: "Ranking Akhir",
    rumus:
      "Urutkan Vᵢ menurun; nilai Vᵢ sama persis memakai peringkat kompetisi (1, 1, 3); urutan tampil di antara nilai sama memakai nama supplier menaik",
    keterangan:
      "Peringkat 1 adalah nilai Vᵢ tertinggi. Nilai yang sama persis pada presisi penuh mendapat peringkat yang sama.",
    tabel: {
      keterangan: "Tabel ranking akhir supplier berdasarkan nilai preferensi Vᵢ",
      judulKolomBaris: "Supplier",
      kolom: [
        { kunci: "peringkat", label: "Peringkat", rata: "kanan" },
        { kunci: "v", label: "Vᵢ", rata: "kanan" },
      ],
      baris: ranking.map((item) => {
        const namaSeri = ranking
          .filter(
            (lain) =>
              lain.supplierId !== item.supplierId &&
              lain.nilaiV === item.nilaiV,
          )
          .map((lain) => lain.nama);
        const substitusiPeringkat = item.seri
          ? `Peringkat kompetisi ${item.peringkat} karena Vᵢ sama persis dengan ${namaSeri.join(", ")}`
          : `Peringkat ${item.peringkat} dari urutan Vᵢ menurun`;
        return {
          kunci: item.supplierId,
          kepala: item.nama,
          sel: [
            { teks: String(item.peringkat), substitusi: substitusiPeringkat },
            { teks: format(item.nilaiV) },
          ],
          peringatan: false,
        };
      }),
    },
    catatan: adaSeri
      ? [
          "Terdapat nilai Vᵢ yang sama persis. Supplier dengan nilai sama memperoleh peringkat kompetisi dan diurutkan menurut nama supplier menaik.",
        ]
      : [],
  };

  return {
    siap: true,
    prasyarat,
    peringatan,
    langkah: [
      langkah1,
      langkah2,
      langkah3,
      langkah4,
      langkah5,
      langkah6,
      langkah7,
      langkah8,
    ],
    ranking,
    ringkasan: {
      jumlahKriteria,
      jumlahSupplier,
      totalBobot,
    },
  };
}
