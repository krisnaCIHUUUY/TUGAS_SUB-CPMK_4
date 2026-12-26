export function formatEmpatDesimal(nilai: number): string {
  if (!Number.isFinite(nilai)) return "-";
  const teks = nilai.toFixed(4);
  return teks === "-0.0000" ? "0.0000" : teks;
}
