import { apakahBobotValid } from "./kriteria";

const TOLERANSI_TOTAL_BOBOT = 0.0001;

export interface BarisRingkasanBobot {
  id: string;
  nama: string;
  bobot: number;
  valid: boolean;
  bobotRelatif: number | null;
}

export interface RingkasanBobot {
  valid: boolean;
  total: number | null;
  peringatanTotal: string | null;
  pesanGalat: string | null;
  baris: BarisRingkasanBobot[];
}

interface KriteriaBobot {
  id: string;
  nama: string;
  bobot: number;
}

export function hitungRingkasanBobot(
  daftar: readonly KriteriaBobot[],
): RingkasanBobot {
  const semuaValid = daftar.every((item) => apakahBobotValid(item.bobot));

  if (!semuaValid) {
    return {
      valid: false,
      total: null,
      peringatanTotal: null,
      pesanGalat:
        "Ada bobot kriteria yang tidak valid. Perbaiki bobot tersebut agar bobot relatif dapat dihitung.",
      baris: daftar.map((item) => ({
        id: item.id,
        nama: item.nama,
        bobot: item.bobot,
        valid: apakahBobotValid(item.bobot),
        bobotRelatif: null,
      })),
    };
  }

  const total = daftar.reduce((jumlah, item) => jumlah + item.bobot, 0);
  const peringatanTotal =
    daftar.length > 0 &&
    Math.abs(total - 1) > TOLERANSI_TOTAL_BOBOT
      ? `Total bobot ${total.toFixed(4)} tidak sama dengan 1. Bobot tetap dinormalkan dengan rumus wⱼ = bⱼ / B.`
      : null;

  return {
    valid: true,
    total,
    peringatanTotal,
    pesanGalat: null,
    baris: daftar.map((item) => ({
      id: item.id,
      nama: item.nama,
      bobot: item.bobot,
      valid: true,
      bobotRelatif: total > 0 ? item.bobot / total : null,
    })),
  };
}
