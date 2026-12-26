"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { useWorkspace } from "./WorkspaceProvider";

// shortcut: klik tautan internal dan tutup/muat ulang tab dijaga; tombol back/forward browser belum dicegat.
export function UnsavedChangesGuard() {
  const { state } = useWorkspace();
  const router = useRouter();
  const dirty = state?.dirty ?? false;
  const [tujuanTertunda, setTujuanTertunda] = useState<string | null>(null);
  const refTujuan = useRef<string | null>(null);

  useEffect(() => {
    if (!dirty) return;

    const tanganiKlik = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      let tujuan: URL;
      try {
        tujuan = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (tujuan.origin !== window.location.origin) return;
      if (
        tujuan.pathname === window.location.pathname &&
        tujuan.search === window.location.search
      ) {
        return;
      }

      event.preventDefault();
      const alamat = `${tujuan.pathname}${tujuan.search}${tujuan.hash}`;
      refTujuan.current = alamat;
      setTujuanTertunda(alamat);
    };

    document.addEventListener("click", tanganiKlik, true);
    return () => document.removeEventListener("click", tanganiKlik, true);
  }, [dirty]);

  useEffect(() => {
    if (!dirty) return;
    const tanganiBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", tanganiBeforeUnload);
    return () =>
      window.removeEventListener("beforeunload", tanganiBeforeUnload);
  }, [dirty]);

  function tetapDiHalaman() {
    refTujuan.current = null;
    setTujuanTertunda(null);
  }

  function tinggalkanHalaman() {
    const alamat = refTujuan.current ?? tujuanTertunda;
    refTujuan.current = null;
    setTujuanTertunda(null);
    if (alamat) router.push(alamat);
  }

  return (
    <Dialog
      open={tujuanTertunda !== null}
      onClose={tetapDiHalaman}
      title="Perubahan belum tersimpan"
      description="Anda memiliki perubahan yang belum disimpan. Jika meninggalkan halaman ini, perubahan tersebut akan hilang."
      footer={
        <>
          <Button variant="secondary" onClick={tetapDiHalaman} data-autofocus>
            Tetap di Halaman
          </Button>
          <Button variant="danger" onClick={tinggalkanHalaman}>
            Tinggalkan Halaman
          </Button>
        </>
      }
    />
  );
}
