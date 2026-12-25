"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LayoutDashboard, Menu, Sparkles, X } from "lucide-react";
import { MODE_OPERASI } from "@/lib/config/mode";
import { cn } from "@/components/ui/cn";
import { LocalModeBanner } from "./LocalModeBanner";
import { ModeIndicator } from "./ModeIndicator";

function Merek({ ringkas = false }: { ringkas?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-sm">
        <Sparkles className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold tracking-tight text-slate-950">SPK TOPSIS</p>
        {!ringkas ? (
          <p className="truncate text-xs text-slate-500">Seleksi Supplier Kosmetik</p>
        ) : null}
      </div>
    </div>
  );
}

function KontenSidebar({ onNavigasi }: { onNavigasi?: () => void }) {
  const pathname = usePathname();
  const aktif = pathname === "/" || pathname.startsWith("/proyek");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="px-5 py-5">
        <Merek />
      </div>

      <nav aria-label="Navigasi utama" className="flex-1 px-3 py-2">
        <Link
          href="/"
          onClick={onNavigasi}
          aria-current={aktif ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
            aktif
              ? "bg-violet-50 text-violet-800"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
          )}
        >
          <LayoutDashboard className="h-5 w-5 shrink-0" aria-hidden="true" />
          Dasbor Proyek
        </Link>
      </nav>

      <div className="border-t border-slate-100 p-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
          Mode penyimpanan
        </p>
        <ModeIndicator />
        <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
          {MODE_OPERASI === "firebase"
            ? "Data tersimpan di Cloud Firestore dan hanya dapat diakses pemilik."
            : "Data hanya tersimpan di browser ini dan tidak disinkronkan."}
        </p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  useEffect(() => {
    if (!menuTerbuka) return;
    const overflowAsli = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuTerbuka(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflowAsli;
    };
  }, [menuTerbuka]);

  return (
    <div className="min-h-screen bg-slate-50">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-violet-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <KontenSidebar />
      </aside>

      {menuTerbuka ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => setMenuTerbuka(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl"
          >
            <button
              type="button"
              autoFocus
              onClick={() => setMenuTerbuka(false)}
              aria-label="Tutup menu"
              className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <KontenSidebar onNavigasi={() => setMenuTerbuka(false)} />
            </div>
          </div>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMenuTerbuka(true)}
            aria-label="Buka menu navigasi"
            aria-expanded={menuTerbuka}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            <Merek ringkas />
          </div>
          <ModeIndicator className="shrink-0" />
        </header>

        <main
          id="konten-utama"
          className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {MODE_OPERASI === "lokal" ? <LocalModeBanner /> : null}
          {children}
        </main>
      </div>
    </div>
  );
}
