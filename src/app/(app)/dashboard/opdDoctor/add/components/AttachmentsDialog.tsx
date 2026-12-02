import { useEffect, useRef, useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";

export type AttachmentDoc = {
  id?: string;
  filePath: string;
  documentName: string;
};

type Props = {
  open: boolean;
  procedureName?: string;
  attachments: AttachmentDoc[];
  isUploading: boolean;
  onClose: () => void;
  /** Resolve true on success so the picker resets; false keeps the file selected for retry. */
  onUpload: (file: File) => Promise<boolean>;
};

const ACCEPT = "image/*,.pdf";

export default function AttachmentsDialog({
  open,
  procedureName,
  attachments,
  isUploading,
  onClose,
  onUpload,
}: Props) {
  const t: any = useT("opd");
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const resetPicker = () => {
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  // Fresh state every time the dialog opens
  useEffect(() => {
    if (open) resetPicker();
  }, [open]);

  const handleOpenChange = (next: boolean) => {
    if (!next && !isUploading) onClose(); // don't allow closing mid-upload
  };

  const handleUpload = async () => {
    if (!file || isUploading) return;
    const ok = await onUpload(file);
    if (ok) resetPicker();
    if (ok) onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 max-w-xl" aria-describedby={undefined}>
        {/* Dark header so the white close icon is visible */}
        <DialogHeader className="bg-[#446986] px-5 py-4 pe-12 text-white">
          <DialogTitle className="text-base">
            {t("procTab.attachments.title", { name: procedureName })}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 px-5 py-4 text-sm">
          <ul className="max-h-48 space-y-1.5 overflow-y-auto">
            {attachments.length ? (
              attachments.map((d, i) => (
                <li key={d.id ?? `${d.filePath}-${i}`} className="flex items-center gap-2">
                  <FileText className="size-4 shrink-0 text-slate-400" />
                  <a
                    href={d.filePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-blue-600 hover:underline"
                    title={d.documentName}
                  >
                    {d.documentName}
                  </a>
                </li>
              ))
            ) : (
              <li className="text-slate-400">{t("procTab.attachments.empty")}</li>
            )}
          </ul>

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            disabled={isUploading}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full rounded-md border border-slate-300 p-2 text-[13px] file:me-3 file:rounded file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-slate-700 hover:file:bg-slate-200 disabled:opacity-60"
          />
        </div>

        <DialogFooter className="border-t border-slate-100 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {t("common.cancel")}
          </button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={!file || isUploading}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#446986] px-4 py-2 text-sm font-medium text-white hover:bg-[#3a5a73] disabled:opacity-60"
          >
            {isUploading && <Loader2 className="size-4 animate-spin" />}
            {t("procTab.attachments.upload")}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}