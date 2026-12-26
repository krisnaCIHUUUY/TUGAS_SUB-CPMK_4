export const PESAN_AKUN_BUKAN_PEMILIK =
  "Akun Google ini bukan akun pemilik aplikasi. Akun tersebut langsung dikeluarkan. Gunakan akun pemilik yang terdaftar untuk masuk.";

export function normalisasiEmail(email: string | null | undefined): string {
  if (typeof email !== "string") return "";
  return email.trim().toLowerCase();
}

export function apakahEmailPemilik(
  email: string | null | undefined,
  emailPemilik: string | null | undefined,
): boolean {
  const kandidat = normalisasiEmail(email);
  const pemilik = normalisasiEmail(emailPemilik);
  return kandidat.length > 0 && kandidat === pemilik;
}
