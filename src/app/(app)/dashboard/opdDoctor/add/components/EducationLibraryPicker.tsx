"use client";

import { useEffect, useMemo, useState } from "react";
import { FiBookOpen, FiCheck, FiEye, FiLink, FiSearch } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import {
  useSearchEducationMaterialsQuery,
  useAttachEducationMaterialMutation,
} from "@/features/api/patientEducationApi";
import { useGetOPDListDiagnosisQuery } from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";
import { EDUCATION_CATEGORIES } from "@/src/app/(app)/dashboard/patientEducationMaterial/constants";
import {
  materialDisplayTitle,
  type EducationMaterial,
} from "./EducationMaterialPreviewModal";

const inputClass =
  "h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-slate-900 outline-none focus:border-slate-300 focus:bg-white";
const labelClass =
  "mb-1 block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-slate-600";

const LANGUAGE_OPTIONS = ["", "en", "ar"]; // "" = all languages

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

interface Props {
  opVisitId: string;
  providedBy?: string;
  /** Ids of library materials already attached to this visit. */
  attachedMaterialIds: string[];
  onPreview: (material: EducationMaterial) => void;
}

export default function EducationLibraryPicker({
  opVisitId,
  providedBy,
  attachedMaterialIds,
  onPreview,
}: Props) {
  const t: any = useT("opd");
  const { lang } = useLocaleFormat();

  const [term, setTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const [category, setCategory] = useState("");
  const [language, setLanguage] = useState(lang === "ar" ? "ar" : "en");
  const [selected, setSelected] = useState<Record<string, EducationMaterial>>(
    {}
  );
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedTerm(term), 300);
    return () => clearTimeout(handle);
  }, [term]);

  const { data: searchResponse, isFetching } = useSearchEducationMaterialsQuery({
    term: debouncedTerm,
    category,
    language,
  });
  const [attachMaterial, { isLoading: attaching }] =
    useAttachEducationMaterialMutation();

  // ICD-10 category prefixes of the visit's diagnoses drive the "Suggested" badge
  // (MedlinePlus Connect-style linking by diagnosis code).
  const { data: diagnosesResponse } = useGetOPDListDiagnosisQuery(
    { opVisitId },
    { skip: !opVisitId }
  );
  const diagnosisPrefixes = useMemo(
    () =>
      asList(diagnosesResponse)
        .map((d: any) => String(d?.code || "").trim().toUpperCase().slice(0, 3))
        .filter(Boolean),
    [diagnosesResponse]
  );

  const attached = useMemo(
    () => new Set(attachedMaterialIds),
    [attachedMaterialIds]
  );

  const isSuggested = (m: EducationMaterial) =>
    !!m.icd10Code &&
    diagnosisPrefixes.some((p) =>
      String(m.icd10Code).toUpperCase().startsWith(p)
    );

  const materials: EducationMaterial[] = useMemo(() => {
    const list = asList(searchResponse) as EducationMaterial[];
    // Suggested first, then the server's alphabetical order.
    return [...list].sort(
      (a, b) => Number(isSuggested(b)) - Number(isSuggested(a))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchResponse, diagnosisPrefixes]);

  const selectedCount = Object.keys(selected).length;

  const toggle = (m: EducationMaterial) => {
    if (!m.id || attached.has(m.id)) return;
    setSelected((prev) => {
      const next = { ...prev };
      if (next[m.id!]) delete next[m.id!];
      else next[m.id!] = m;
      return next;
    });
  };

  const handleAttach = async () => {
    if (!providedBy) {
      handleApiError(t("education.toast.noDoctor"));
      return;
    }
    let attachedCount = 0;
    for (const m of Object.values(selected)) {
      try {
        await attachMaterial({
          opVisitId,
          topic: m.category || "Other",
          method: "Written Material",
          patientUnderstanding: "UnableToAssess",
          notes: notes.trim() || null,
          providedBy,
          providedAt: new Date().toISOString(),
          materialId: m.id,
          materialTitle: m.title,
        }).unwrap();
        attachedCount += 1;
      } catch (error: any) {
        if (error?.status === 409) {
          handleApiError(
            t("eduLibrary.toast.duplicate", {
              title: materialDisplayTitle(m, lang),
            })
          );
        } else {
          handleApiError(
            error,
            t("eduLibrary.toast.attachFailed"),
            t("eduLibrary.toast.attachFailed")
          );
        }
      }
    }
    if (attachedCount > 0) {
      handleApiSuccess(t("eduLibrary.toast.attached", { count: attachedCount }));
    }
    setSelected({});
    setNotes("");
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <FiBookOpen className="h-5 w-5 text-[#446986]" />
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            {t("eduLibrary.title")}
          </h3>
          <p className="text-xs text-slate-500">{t("eduLibrary.subtitle")}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="md:col-span-1">
          <label className={labelClass}>{t("eduLibrary.search")}</label>
          <div className="relative">
            <FiSearch className="pointer-events-none absolute start-2 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={t("eduLibrary.searchPlaceholder")}
              className={`${inputClass} ps-8`}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>{t("eduLibrary.category")}</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
          >
            <option value="">{t("eduLibrary.allCategories")}</option>
            {EDUCATION_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`education.topics.${keySlug(c)}`, { defaultValue: c })}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>{t("eduLibrary.language")}</label>
          <div className="flex overflow-hidden rounded-lg border border-slate-200">
            {LANGUAGE_OPTIONS.map((l) => (
              <button
                key={l || "all"}
                type="button"
                onClick={() => setLanguage(l)}
                className={`h-9 flex-1 px-2 text-xs font-semibold transition ${
                  language === l
                    ? "bg-[#446986] text-white"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {t(`eduLibrary.languages.${l || "all"}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 max-h-80 overflow-y-auto">
        {isFetching && materials.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            {t("common.loading")}
          </p>
        ) : materials.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            {t("eduLibrary.empty")}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {materials.map((m) => {
              const isAttached = !!m.id && attached.has(m.id);
              const isSelected = !!m.id && !!selected[m.id];
              return (
                <div
                  key={m.id}
                  onClick={() => toggle(m)}
                  className={`flex gap-3 rounded-lg border p-3 transition ${
                    isAttached
                      ? "cursor-default border-green-200 bg-green-50/50"
                      : isSelected
                        ? "cursor-pointer border-[#446986] bg-[#446986]/5"
                        : "cursor-pointer border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected || isAttached}
                    disabled={isAttached}
                    onChange={() => toggle(m)}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={materialDisplayTitle(m, lang)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#446986]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-semibold text-slate-900">
                        {materialDisplayTitle(m, lang)}
                      </p>
                      {isSuggested(m) && (
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                          {t("eduLibrary.suggested")}
                        </span>
                      )}
                      {isAttached && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                          <FiCheck className="h-3 w-3" />
                          {t("eduLibrary.attached")}
                        </span>
                      )}
                    </div>
                    {m.summary && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                        {m.summary}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5">
                        {t(`education.topics.${keySlug(m.category || "")}`, {
                          defaultValue: m.category || "-",
                        })}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5">
                        {t(`eduLibrary.languages.${m.language || "en"}`)}
                      </span>
                      {m.contentType === "Link" && (
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5">
                          <FiLink className="h-3 w-3" />
                          {t("eduLibrary.contentTypes.link")}
                        </span>
                      )}
                      {m.icd10Code && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5">
                          <bdi>{m.icd10Code}</bdi>
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreview(m);
                        }}
                        className="ms-auto inline-flex items-center gap-1 font-semibold text-[#446986] hover:underline"
                      >
                        <FiEye className="h-3.5 w-3.5" />
                        {t("eduLibrary.preview")}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-3 grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_auto]">
        <div>
          <label className={labelClass}>{t("eduLibrary.notes")}</label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t("eduLibrary.notesPlaceholder")}
            className={inputClass}
          />
        </div>
        <Button
          type="button"
          variant="danger"
          onClick={handleAttach}
          disabled={attaching || selectedCount === 0}
        >
          {attaching
            ? t("common.saving")
            : t("eduLibrary.attachSelected", { count: selectedCount })}
        </Button>
      </div>
    </section>
  );
}
