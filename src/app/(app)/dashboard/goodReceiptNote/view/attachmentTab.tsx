"use client";

import { useRef } from "react";
import { Download, Paperclip, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";

const documents = [
  {
    name: "Invoice_MC-1184.pdf",
    typeKey: "goodReceiptNote.attachments.types.invoice",
    meta: "218 KB · 2026-05-18 11:20",
  },
  {
    name: "Challan_DC-88210.pdf",
    typeKey: "goodReceiptNote.attachments.types.challan",
    meta: "96 KB · 2026-05-18 11:21",
  },
  {
    name: "QC_Report_0421.pdf",
    typeKey: "goodReceiptNote.attachments.types.qcReport",
    meta: "142 KB · 2026-05-18 12:05",
  },
  {
    name: "Carton_Condition.jpg",
    typeKey: "goodReceiptNote.attachments.types.photo",
    meta: "1.2 MB · 2026-05-18 11:32",
  },
];

export default function AttachmentTab() {
  const t = useT("stock");
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="w-full min-w-0">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            {t("goodReceiptNote.attachments.description")}
          </p>
          <input ref={fileInputRef} type="file" multiple className="hidden" />
          <Button
            variant="danger"
            className="gap-2"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            {t("goodReceiptNote.attachments.upload")}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {documents.map(({ name, typeKey, meta }) => (
            <div
              key={name}
              className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-slate-200 text-sky-700">
                <Paperclip className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-sm font-semibold text-slate-900"
                  title={name}
                >
                  <bdi>{name}</bdi>
                </p>
                <p
                  className="truncate text-xs text-slate-400"
                  title={`${t(typeKey)} · ${meta}`}
                >
                  {t(typeKey)} · <bdi>{meta}</bdi>
                </p>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 border-slate-300 text-slate-500"
                aria-label={t("goodReceiptNote.attachments.download", { name })}
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
