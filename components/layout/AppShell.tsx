"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { MODE_OPERASI } from "@/lib/config/mode";
import { useAuth, type PenggunaAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { useToast } from "@/components/ui/ToastProvider";
import { LocalModeBanner } from "./LocalModeBanner";
import { ModeIndicator } from "./ModeIndicator";

function Merek({ ringkas = false }: { ringkas?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[15px] font-bold tracking-tight text-ink">
        SPK <span className="text-plum-700">TOPSIS</span>
      </p>
      {!ringkas ? (
        <p className="mt-0.5 truncate text-xs leading-relaxed text-ink-soft">
          Seleksi Supplier Kosmetik
        </p>
      ) : null}
    </div>
  );
}

function KontenSidebar({
  onNavigasi,
  pengguna,
  sedangKeluar,
  onKeluar,
}: {
  onNavigasi?: () => void;
  pengguna: PenggunaAuth | null;
  sedangKeluar: boolean;
  onKeluar: () => void;
}) {
  const pathname = usePathname();
  const aktif = pathname === "/" || pathname.startsWith("/proyek");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-rule px-6 py-6">
        <Merek />
      </div>

      <nav
        aria-label="Navigasi utama"
        className="min-h-0 flex-1 overflow-y-auto px-4 py-5"
      >
        <p className="px-3 text-xs font-semibold text-ink-soft">Ruang kerja</p>
        <Link
          href="/"
          onClick={onNavigasi}
          aria-current={aktif ? "page" : undefined}
          className={cn(
            "mt-2 flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600 focus-visible:ring-offset-2",
            aktif
              ? "bg-plum-50 font-semibold text-plum-800"
              : "font-medium text-ink-soft hover:bg-canvas hover:text-ink",
          )}
        >
          <span>Dasbor Proyek</span>
          {aktif ? (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-plum-600"
            />
          ) : null}
        </Link>
      </nav>

      <footer className="border-t border-rule px-6 py-5">
        <p className="text-xs font-semibold text-ink-soft">Mode penyimpanan</p>
        <div className="mt-2.5">
          <ModeIndicator />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-soft">
          {MODE_OPERASI === "firebase"
            ? "Data tersimpan di Cloud Firestore dan dapat diakses semua pengguna yang masuk."
            : "Data hanya tersimpan di browser ini dan tidak disinkronkan."}
        </p>

        {MODE_OPERASI === "firebase" && pengguna ? (
          <div className="mt-4 border-t border-rule pt-4">
            <p className="text-xs font-semibold text-ink-soft">Akun Google</p>
            {pengguna.email ? (
              <p className="mt-1 break-all text-sm font-medium text-ink">
                {pengguna.email}
              </p>
            ) : null}
            <Button
              variant="secondary"
              onClick={onKeluar}
              disabled={sedangKeluar}
              aria-busy={sedangKeluar ? "true" : undefined}
              className="mt-3 w-full"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {sedangKeluar ? "Keluar…" : "Keluar"}
            </Button>
          </div>
        ) : null}
      </footer>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const refTombolMenu = useRef<HTMLButtonElement>(null);
  const refSheet = useRef<HTMLDivElement>(null);
  const { pengguna, sedangKeluar, keluar } = useAuth();
  const { tampilToast } = useToast();

  function tutupMenu(kembalikanFokus = true) {
    setMenuTerbuka(false);
    if (kembalikanFokus) refTombolMenu.current?.focus();
  }

  async function tanganiKeluar() {
    try {
      await keluar();
      tutupMenu(false);
    } catch (error) {
      tampilToast(
        error instanceof Error ? error.message : "Gagal keluar. Coba lagi.",
        "galat",
      );
    }
  }

  useEffect(() => {
    if (!menuTerbuka) return;
    const overflowAsli = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuTerbuka(false);
        refTombolMenu.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      const sheet = refSheet.current;
      if (!sheet) return;
      const fokusable = Array.from(
        sheet.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      );
      if (fokusable.length === 0) return;

      const pertama = fokusable[0];
      const terakhir = fokusable[fokusable.length - 1];
      const aktif = document.activeElement;
      if (event.shiftKey && (aktif === pertama || !sheet.contains(aktif))) {
        event.preventDefault();
        terakhir.focus();
      } else if (!event.shiftKey && (aktif === terakhir || !sheet.contains(aktif))) {
        event.preventDefault();
        pertama.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflowAsli;
    };
  }, [menuTerbuka]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-plum-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-rule bg-white lg:block">
        <KontenSidebar
          pengguna={pengguna}
          sedangKeluar={sedangKeluar}
          onKeluar={() => {
            void tanganiKeluar();
          }}
        />
      </aside>

      {menuTerbuka ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-slate-950/45"
            onClick={() => tutupMenu()}
          />
          <div
            ref={refSheet}
            id="menu-navigasi"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl"
          >
            <button
              type="button"
              autoFocus
              onClick={() => tutupMenu()}
              aria-label="Tutup menu"
              className="absolute right-3 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-plum-50 hover:text-plum-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600 focus-visible:ring-offset-2"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <KontenSidebar
                onNavigasi={() => tutupMenu(false)}
                pengguna={pengguna}
                sedangKeluar={sedangKeluar}
                onKeluar={() => {
                  void tanganiKeluar();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-rule bg-white px-4 lg:hidden">
          <button
            ref={refTombolMenu}
            type="button"
            onClick={() => setMenuTerbuka(true)}
            aria-label="Buka menu navigasi"
            aria-expanded={menuTerbuka}
            aria-controls="menu-navigasi"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-ink-soft transition-colors hover:bg-plum-50 hover:text-plum-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum-600 focus-visible:ring-offset-2"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
            Menu
          </button>
          <div className="min-w-0 flex-1">
            <Merek ringkas />
          </div>
          <ModeIndicator className="shrink-0" />
        </header>

        <main
          id="konten-utama"
          className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10"
        >
          {MODE_OPERASI === "lokal" ? <LocalModeBanner /> : null}
          {children}
        </main>
      </div>
    </div>
  );
}
