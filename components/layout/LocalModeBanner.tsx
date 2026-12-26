export function LocalModeBanner() {
  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
    >
      <span
        aria-hidden="true"
        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-amber-600"
      />
      <p className="leading-relaxed">
        <span className="font-semibold">Mode Lokal: data hanya tersimpan di browser ini.</span>{" "}
        Konfigurasi Firebase belum lengkap, jadi data tidak disinkronkan ke Cloud Firestore.
      </p>
    </div>
  );
}
