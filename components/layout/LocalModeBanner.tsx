import { AlertTriangle } from "lucide-react";

export function LocalModeBanner() {
  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-sm"
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
      <p className="leading-relaxed">
        <span className="font-semibold">Mode Lokal: data hanya tersimpan di browser ini.</span>{" "}
        Konfigurasi Firebase belum lengkap, jadi data tidak disinkronkan ke Cloud Firestore.
      </p>
    </div>
  );
}
