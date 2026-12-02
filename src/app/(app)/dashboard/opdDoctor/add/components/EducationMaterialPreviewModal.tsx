"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { FiExternalLink, FiPrinter } from "react-icons/fi";

export interface EducationMaterial {
  id?: string;
  title?: string;
  titleArabic?: string | null;
  category?: string | null;
  language?: string | null;
  contentType?: string | null;
  contentText?: string | null;
  contentUrl?: string | null;
  icd10Code?: string | null;
  drugKeyword?: string | null;
  summary?: string | null;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Only plain http(s) links are ever opened.
export const safeUrl = (url?: string | null) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
};

// Title shown to the doctor: the Arabic title when the UI is Arabic and one exists.
export const materialDisplayTitle = (m: EducationMaterial, lang: string) =>
  (lang === "ar" && m.titleArabic) || m.title || "";

export const materialParagraphs = (m: EducationMaterial) =>
  (m.contentText || "")
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);

interface Props {
  open: boolean;
  material: EducationMaterial | null;
  lang: string;
  onClose: () => void;
}

export default function EducationMaterialPreviewModal({
  open,
  material,
  lang,
  onClose,
}: Props) {
  const t: any = useT("opd");
  if (!material) return null;

  const title = materialDisplayTitle(material, lang);
  const paragraphs = materialParagraphs(material);
  const url = safeUrl(material.contentUrl);
  const contentDir = material.language === "ar" ? "rtl" : "ltr";

  const handlePrint = () => {
    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) return;
    const body = paragraphs.map((p) => `<li>${escapeHtml(p)}</li>`).join("");
    win.document.write(
      `<!doctype html><html dir="${contentDir}"><head><meta charset="utf-8"><title>${escapeHtml(
        title
      )}</title><style>body{font-family:Arial,Tahoma,sans-serif;padding:32px;color:#0f172a;line-height:1.7}h1{font-size:22px;margin:0 0 8px}p.sub{color:#475569;margin:0 0 16px}li{margin-bottom:8px}</style></head><body><h1>${escapeHtml(
        title
      )}</h1>${
        material.summary
          ? `<p class="sub">${escapeHtml(material.summary)}</p>`
          : ""
      }<ul>${body}</ul>${
        url ? `<p><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></p>` : ""
      }</body></html>`
    );
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="max-w-2xl p-6">
        <DialogHeader className={""}>
          <DialogTitle className={""}>{title}</DialogTitle>
          <DialogDescription className={""}>
            {[
              material.category
                ? t(`education.topics.${keySlug(material.category)}`, {
                    defaultValue: material.category,
                  })
                : null,
              material.language
                ? t(`eduLibrary.languages.${material.language}`, {
                    defaultValue: material.language,
                  })
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </DialogDescription>
        </DialogHeader>

        <div
          dir={contentDir}
          className="mt-2 max-h-[60vh] space-y-3 overflow-y-auto text-sm leading-7 text-slate-800"
        >
          {material.summary && (
            <p className="rounded-md bg-slate-50 px-3 py-2 text-slate-600">
              {material.summary}
            </p>
          )}
          {paragraphs.length > 0 ? (
            <ul className="list-disc space-y-2 ps-5">
              {paragraphs.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          ) : !url ? (
            <p className="text-slate-500">{t("eduLibrary.noContent")}</p>
          ) : null}
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold text-[#446986] underline"
            >
              <FiExternalLink className="h-4 w-4" />
              {t("eduLibrary.openLink")}
            </a>
          )}
        </div>

        <DialogFooter className="mt-4">
          {paragraphs.length > 0 && (
            <Button variant="outline" onClick={handlePrint}>
              <FiPrinter className="h-4 w-4" /> {t("common.print")}
            </Button>
          )}
          <Button onClick={onClose}>{t("common.close")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
