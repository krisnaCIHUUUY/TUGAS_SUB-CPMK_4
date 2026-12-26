"use client";

import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ImportDialog } from "@/components/xlsx/ImportDialog";
import { unduhTemplateXlsx } from "@/lib/xlsx/template";

export function XlsxActions() {
  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [galatUnduh, setGalatUnduh] = useState<string | null>(null);

  function unduhTemplate() {
    setGalatUnduh(null);
    try {
      unduhTemplateXlsx();
    } catch (e) {
      const detail = e instanceof Error && e.message ? ` ${e.message}` : "";
      setGalatUnduh(`Gagal mengunduh template.${detail}`);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          variant="secondary"
          onClick={unduhTemplate}
          className="w-full sm:w-auto"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Unduh Template
        </Button>
        <Button
          onClick={() => setDialogTerbuka(true)}
          className="w-full sm:w-auto"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          Impor XLSX
        </Button>
      </div>
      {galatUnduh ? (
        <p role="alert" className="mt-2 text-xs leading-relaxed text-rose-800">
          {galatUnduh}
        </p>
      ) : null}
      <ImportDialog
        open={dialogTerbuka}
        onClose={() => setDialogTerbuka(false)}
      />
    </div>
  );
}
