"use client";

/**
 * PatientDocumentsPanel - patient document upload / list (HL7 FHIR DocumentReference style).
 *
 * Two modes behind one prop contract:
 *
 *  1. PROFILE mode  (`patientId` provided)
 *     Talks to the server directly: lists current documents (type, name, size, expiry badge, version,
 *     uploaded date), uploads immediately, previews through a short-lived server link, toggles version
 *     history and deletes with a mandatory reason (soft delete + audit on the server).
 *
 *  2. WIZARD mode   (no `patientId`)
 *     Works on a local list held by the parent. Nothing is sent until the parent saves the patient.
 *       value    : Array<{ id, file: File, documentType, expiryDate: "YYYY-MM-DD"|"", notes }>
 *       onChange : (newList) => void
 *     The parent posts the list with `buildDocumentFormData(list, formData)` (exported below), which
 *     appends repeated `documents` files plus a `documentMeta` JSON array in the same order.
 *     Use `validateDocumentList(list)` before moving on (returns [] when everything is valid).
 *
 * Props
 *   patientId?     string   profile mode when set
 *   value?         array    wizard mode list (default [])
 *   onChange?      fn       wizard mode change callback
 *   readOnly?      bool     hides the add form and remove/delete actions
 *   compact?       bool     tighter spacing (for embedding in the wizard)
 *   suggestedType? string   pre-selects this document type in the add form (wizard hint)
 *
 * Imperative handle (ref) - lets another panel (e.g. insurance) push a file into the list:
 *   ref.current.addFile(file, documentType, { expiryDate?, notes? }) -> { ok: boolean, error?: string }
 *   In profile mode this uploads straight away; in wizard mode it appends to the local list.
 *
 * Client validation mirrors the server: .pdf/.jpg/.jpeg/.png only, max 10 MB, not empty, IdCopy
 * needs an expiry date. The server re-checks the real file signature - never trust this alone.
 */

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import {
  AlertTriangle,
  Eye,
  FileText,
  History,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import {
  useDeletePatientDocumentMutation,
  useDocumentTypesQuery,
  usePatientDocumentsQuery,
  useUploadPatientDocumentMutation,
} from "@/features/api/patientDocumentApi";

// ---------------------------------------------------------------- shared policy (mirror of the server)
export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024; // keep in sync with PatientDocumentRules.MaxFileSizeBytes
export const DOCUMENT_ACCEPT = ".pdf,.jpg,.jpeg,.png";
const ALLOWED_EXT = [".pdf", ".jpg", ".jpeg", ".png"];
const EXPIRING_SOON_DAYS = 30;
const MIN_DELETE_REASON = 5;
const MAX_NOTES = 500;

// Used until (or if) GET /api/PatientDocument/types answers.
const FALLBACK_TYPES = [
  { value: "IdCopy", requiresExpiry: true, isVersioned: true },
  { value: "InsuranceCard", requiresExpiry: false, isVersioned: true },
  { value: "ReferralLetter", requiresExpiry: false, isVersioned: false },
  { value: "ConsentForm", requiresExpiry: false, isVersioned: false },
  { value: "Other", requiresExpiry: false, isVersioned: false },
];

/** Returns an i18n error key (under registration.documents.errors) or null when the file is acceptable. */
export function validateDocumentFile(file) {
  if (!file) return "file";
  if (!file.size) return "empty";
  if (file.size > DOCUMENT_MAX_BYTES) return "size";
  const name = (file.name || "").toLowerCase();
  if (!ALLOWED_EXT.some((e) => name.endsWith(e))) return "extension";
  return null;
}

/** Returns [{ id, error }] for list entries that would be rejected by the server; [] when all valid. */
export function validateDocumentList(list = [], types = FALLBACK_TYPES) {
  const problems = [];
  for (const item of list) {
    const fileError = validateDocumentFile(item.file);
    if (fileError) {
      problems.push({ id: item.id, error: fileError });
      continue;
    }
    const info = types.find((x) => x.value === item.documentType);
    if (!info) problems.push({ id: item.id, error: "type" });
    else if (info.requiresExpiry && !item.expiryDate) problems.push({ id: item.id, error: "expiryRequired" });
  }
  return problems;
}

/**
 * Appends the wizard list to a FormData for the composite registration endpoint:
 * repeated `documents` files + `documentMeta` = JSON array in the same order.
 */
export function buildDocumentFormData(list = [], formData = new FormData()) {
  list.forEach((d) => formData.append("documents", d.file, d.file.name));
  formData.append(
    "documentMeta",
    JSON.stringify(
      list.map((d) => ({
        documentType: d.documentType,
        expiryDate: d.expiryDate || null,
        notes: d.notes || null,
      }))
    )
  );
  return formData;
}

// ---------------------------------------------------------------- small helpers
const newId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `doc-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const isImageName = (name = "", contentType = "") =>
  contentType.startsWith("image/") || /\.(jpe?g|png)$/i.test(name);

function formatSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const formatDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value).slice(0, 10) : d.toLocaleDateString();
};

/** Whole days from today (local) until the given YYYY-MM-DD date; negative when past. */
function daysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

function useObjectUrl(file) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!file) {
      setUrl(null);
      return undefined;
    }
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return url;
}

const inputCls =
  "h-10 w-full rounded border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none focus:border-[#446986] focus:ring-1 focus:ring-[#446986] disabled:bg-gray-100";

function Field({ label, required, children, className = "" }) {
  return (
    <label className={`flex flex-col gap-1 text-sm ${className}`}>
      <span className="font-medium text-gray-700">
        {label}
        {required ? <span className="ms-0.5 text-red-500">*</span> : null}
      </span>
      {children}
    </label>
  );
}

function Thumb({ item }) {
  const localUrl = useObjectUrl(item.file);
  const image = isImageName(item.name, item.contentType);
  const src = item.file ? localUrl : item.previewUrl;
  if (image && src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="h-10 w-10 shrink-0 rounded border object-cover" />;
  }
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border bg-gray-50 text-gray-500">
      {image ? <ImageIcon size={18} /> : <FileText size={18} />}
    </span>
  );
}

function ExpiryBadge({ expiryDate, isExpired, expiresInDays, t }) {
  if (!expiryDate) {
    return <span className="text-xs text-gray-400">{t("registration.documents.badge.noExpiry")}</span>;
  }
  const days = expiresInDays ?? daysUntil(expiryDate);
  const expired = isExpired ?? (days !== null && days < 0);
  const soon = !expired && days !== null && days <= EXPIRING_SOON_DAYS;
  const tone = expired
    ? "bg-red-100 text-red-700"
    : soon
    ? "bg-amber-100 text-amber-800"
    : "bg-green-100 text-green-700";
  const text = expired
    ? t("registration.documents.badge.expired")
    : soon
    ? t("registration.documents.badge.expiresIn", { days })
    : t("registration.documents.badge.valid");
  return (
    <span className="flex flex-col items-start gap-0.5">
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>
        {expired || soon ? <AlertTriangle size={12} /> : null}
        {text}
      </span>
      <span className="text-xs text-gray-500">
        <bdi>{formatDate(expiryDate)}</bdi>
      </span>
    </span>
  );
}

function PreviewDialog({ item, onClose, t }) {
  const localUrl = useObjectUrl(item?.file);
  const url = item ? (item.file ? localUrl : item.previewUrl) : null;
  const image = item ? isImageName(item.name, item.contentType) : false;
  return (
    <Dialog open={!!item} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[90vh] max-w-4xl flex-col gap-0 p-0">
        <DialogHeader className="bg-[#446986] px-5 py-3 text-start text-white">
          <DialogTitle className="truncate pe-8">{item?.name}</DialogTitle>
          <DialogDescription className="sr-only">{t("registration.documents.preview.title")}</DialogDescription>
        </DialogHeader>
        <div className="flex min-h-[50vh] flex-1 items-center justify-center overflow-auto bg-gray-100 p-2">
          {!url ? (
            <p className="text-sm text-gray-500">{t("registration.documents.preview.unavailable")}</p>
          ) : image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={item?.name} className="max-h-[75vh] max-w-full object-contain" />
          ) : (
            <iframe src={url} title={item?.name} className="h-[75vh] w-full rounded bg-white" />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------- main component
const PatientDocumentsPanel = forwardRef(function PatientDocumentsPanel(
  { patientId, value = [], onChange, readOnly = false, compact = false, suggestedType },
  ref
) {
  const t = useT("patient");
  const profileMode = !!patientId;

  const { data: typesData } = useDocumentTypesQuery();
  const types = useMemo(
    () => (Array.isArray(typesData) && typesData.length ? typesData : FALLBACK_TYPES),
    [typesData]
  );

  const [showHistory, setShowHistory] = useState(false);
  const {
    data: serverDocs = [],
    isFetching,
  } = usePatientDocumentsQuery({ patientId, includeHistory: showHistory }, { skip: !profileMode });
  const [uploadDocument, { isLoading: uploading }] = useUploadPatientDocumentMutation();
  const [deleteDocument, { isLoading: deleting }] = useDeletePatientDocumentMutation();

  // add form
  const emptyForm = { documentType: suggestedType || "IdCopy", file: null, expiryDate: "", notes: "" };
  const [form, setForm] = useState(emptyForm);
  const [fileKey, setFileKey] = useState(0);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (suggestedType) setForm((f) => ({ ...f, documentType: suggestedType }));
  }, [suggestedType]);

  const typeInfo = (v) => types.find((x) => x.value === v) || { value: v, requiresExpiry: false, isVersioned: false };
  const typeLabel = (v) => t(`registration.documents.types.${v}`, { defaultValue: v });
  const errText = (key) => t(`registration.documents.errors.${key}`, { maxMb: DOCUMENT_MAX_BYTES / (1024 * 1024) });

  const resetForm = () => {
    setForm({ ...emptyForm, documentType: form.documentType });
    setFileKey((k) => k + 1);
  };

  // Shared entry point: validates, then uploads (profile) or appends (wizard).
  const addDocument = useCallback(
    async ({ file, documentType, expiryDate = "", notes = "" }, { allowMissingExpiry = false } = {}) => {
      const info = types.find((x) => x.value === documentType);
      if (!info) return { ok: false, error: errText("type") };
      const fileError = validateDocumentFile(file);
      if (fileError) return { ok: false, error: errText(fileError) };
      if (info.requiresExpiry && !expiryDate && !allowMissingExpiry)
        return { ok: false, error: errText("expiryRequired") };
      if ((notes || "").length > MAX_NOTES) return { ok: false, error: errText("notes") };

      if (profileMode) {
        try {
          await uploadDocument({ patientId, documentType, file, expiryDate, notes }).unwrap();
          handleApiSuccess(t("registration.documents.toast.uploaded"));
          return { ok: true };
        } catch (err) {
          handleApiError(err);
          return { ok: false, error: err?.data?.message || "" };
        }
      }
      onChange?.([...(value || []), { id: newId(), file, documentType, expiryDate, notes }]);
      return { ok: true };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profileMode, patientId, value, onChange, types, t]
  );

  useImperativeHandle(
    ref,
    () => ({
      // Another panel (insurance) pushes a file; a missing expiry is allowed here and flagged in the list.
      addFile: (file, documentType, extra = {}) =>
        addDocument({ file, documentType, ...extra }, { allowMissingExpiry: true }),
    }),
    [addDocument]
  );

  const submitForm = async () => {
    setError("");
    const result = await addDocument(form);
    if (!result.ok) {
      setError(result.error || "");
      return;
    }
    resetForm();
  };

  const removeLocal = (id) => onChange?.((value || []).filter((d) => d.id !== id));
  const patchLocal = (id, patch) =>
    onChange?.((value || []).map((d) => (d.id === id ? { ...d, ...patch } : d)));

  const confirmDelete = async () => {
    try {
      await deleteDocument({ id: toDelete.id, patientId, reason: reason.trim() }).unwrap();
      handleApiSuccess(t("registration.documents.toast.deleted"));
      setToDelete(null);
      setReason("");
    } catch (err) {
      handleApiError(err);
    }
  };

  // Unified rows for the list.
  const rows = useMemo(() => {
    if (profileMode) {
      return (serverDocs || []).map((d) => ({
        id: d.id,
        name: d.fileName,
        contentType: d.contentType,
        size: d.sizeBytes,
        documentType: d.documentType,
        expiryDate: d.expiryDate,
        isExpired: d.isExpired,
        expiresInDays: d.expiresInDays,
        version: d.versionNumber,
        isCurrent: d.isCurrent,
        uploadedOn: d.uploadedOn,
        notes: d.notes,
        previewUrl: d.previewUrl,
      }));
    }
    return (value || []).map((d) => ({
      id: d.id,
      file: d.file,
      name: d.file?.name,
      contentType: d.file?.type,
      size: d.file?.size,
      documentType: d.documentType,
      expiryDate: d.expiryDate,
      isCurrent: true,
      notes: d.notes,
      local: true,
    }));
  }, [profileMode, serverDocs, value]);

  const attention = rows.filter((r) => {
    if (!r.isCurrent || !r.expiryDate) return false;
    const days = r.expiresInDays ?? daysUntil(r.expiryDate);
    return days !== null && days <= EXPIRING_SOON_DAYS;
  }).length;

  const pad = compact ? "p-3" : "p-4";
  const currentInfo = typeInfo(form.documentType);

  return (
    <div className={`flex flex-col gap-4 rounded-lg border border-gray-200 bg-white ${pad}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-gray-800">{t("registration.documents.title")}</h3>
          {!compact ? <p className="text-xs text-gray-500">{t("registration.documents.subtitle")}</p> : null}
        </div>
        <div className="flex items-center gap-2">
          {attention > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
              <AlertTriangle size={12} />
              {t("registration.documents.attention", { count: attention })}
            </span>
          ) : null}
          {profileMode ? (
            <Button
              variant="outline"
              size="sm"
              className="!px-3 !py-1 text-xs"
              onClick={() => setShowHistory((s) => !s)}
              aria-pressed={showHistory}
            >
              <History size={14} />
              {showHistory ? t("registration.documents.actions.hideHistory") : t("registration.documents.actions.showHistory")}
            </Button>
          ) : null}
        </div>
      </div>

      {/* add form */}
      {!readOnly ? (
        <div className="rounded-md border border-dashed border-gray-300 bg-gray-50/60 p-3">
          <div className={`grid gap-3 ${compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 md:grid-cols-4"}`}>
            <Field label={t("registration.documents.fields.type")} required>
              <select
                className={inputCls}
                value={form.documentType}
                onChange={(e) => setForm((f) => ({ ...f, documentType: e.target.value }))}
              >
                {types.map((x) => (
                  <option key={x.value} value={x.value}>
                    {typeLabel(x.value)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("registration.documents.fields.file")} required>
              <input
                key={fileKey}
                type="file"
                accept={DOCUMENT_ACCEPT}
                className="block w-full cursor-pointer text-sm file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-[#446986] file:px-3 file:py-2 file:text-white"
                onChange={(e) => setForm((f) => ({ ...f, file: e.target.files?.[0] || null }))}
              />
            </Field>
            <Field label={t("registration.documents.fields.expiry")} required={currentInfo.requiresExpiry}>
              <input
                type="date"
                className={inputCls}
                value={form.expiryDate}
                onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))}
              />
            </Field>
            <Field label={t("registration.documents.fields.notes")}>
              <input
                type="text"
                className={inputCls}
                maxLength={MAX_NOTES}
                value={form.notes}
                placeholder={t("registration.documents.fields.notesPlaceholder")}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </Field>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-gray-500">
              {t("registration.documents.hint", { maxMb: DOCUMENT_MAX_BYTES / (1024 * 1024) })}
              {currentInfo.isVersioned ? ` ${t("registration.documents.versionedHint")}` : ""}
            </p>
            <Button
              size="sm"
              className="!px-4 !py-2"
              onClick={submitForm}
              disabled={uploading}
              icon={uploading ? <Loader2 size={16} className="animate-spin" /> : profileMode ? <Upload size={16} /> : <Plus size={16} />}
            >
              {uploading
                ? t("registration.documents.actions.uploading")
                : profileMode
                ? t("registration.documents.actions.upload")
                : t("registration.documents.actions.add")}
            </Button>
          </div>
          {error ? (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* list */}
      {profileMode && isFetching && rows.length === 0 ? (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Loader2 size={16} className="animate-spin" /> {t("registration.documents.loading")}
        </div>
      ) : rows.length === 0 ? (
        <p className="rounded-md bg-gray-50 py-6 text-center text-sm text-gray-500">{t("registration.documents.empty")}</p>
      ) : (
        <ul className="flex flex-col divide-y rounded-md border border-gray-200">
          {rows.map((r) => {
            const info = typeInfo(r.documentType);
            const missingExpiry = r.local && info.requiresExpiry && !r.expiryDate;
            return (
              <li key={r.id} className={`flex flex-wrap items-center gap-3 px-3 py-2 ${r.isCurrent ? "" : "bg-gray-50 opacity-80"}`}>
                <Thumb item={r} />
                <div className="min-w-[10rem] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#446986]/10 px-2 py-0.5 text-xs font-semibold text-[#446986]">
                      {typeLabel(r.documentType)}
                    </span>
                    {!r.local ? (
                      <span className="text-xs text-gray-500">
                        {t("registration.documents.version", { n: r.version })}
                        {!r.isCurrent ? ` - ${t("registration.documents.superseded")}` : ""}
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-sm font-medium text-gray-800" title={r.name}>
                    {r.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    <bdi>{formatSize(r.size)}</bdi>
                    {r.uploadedOn ? (
                      <>
                        {" - "}
                        {t("registration.documents.uploadedOn")} <bdi>{formatDate(r.uploadedOn)}</bdi>
                      </>
                    ) : null}
                    {r.notes ? ` - ${r.notes}` : ""}
                  </p>
                </div>

                <div className="min-w-[8rem]">
                  {missingExpiry ? (
                    <label className="flex flex-col gap-0.5 text-xs text-red-600">
                      {t("registration.documents.badge.expiryRequired")}
                      <input
                        type="date"
                        className="h-8 rounded border border-red-300 px-2 text-xs"
                        value={r.expiryDate || ""}
                        onChange={(e) => patchLocal(r.id, { expiryDate: e.target.value })}
                      />
                    </label>
                  ) : (
                    <ExpiryBadge
                      expiryDate={r.expiryDate}
                      isExpired={r.isExpired}
                      expiresInDays={r.expiresInDays}
                      t={t}
                    />
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("registration.documents.actions.preview")}
                    title={t("registration.documents.actions.preview")}
                    onClick={() => setPreview(r)}
                  >
                    <Eye size={18} />
                  </Button>
                  {!readOnly && r.isCurrent !== false ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-600"
                      aria-label={r.local ? t("registration.documents.actions.remove") : t("registration.documents.actions.delete")}
                      title={r.local ? t("registration.documents.actions.remove") : t("registration.documents.actions.delete")}
                      onClick={() => (r.local ? removeLocal(r.id) : (setReason(""), setToDelete(r)))}
                    >
                      <Trash2 size={18} />
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <PreviewDialog item={preview} onClose={() => setPreview(null)} t={t} />

      {/* delete with mandatory reason */}
      <Dialog open={!!toDelete} onOpenChange={(o) => !o && !deleting && setToDelete(null)}>
        <DialogContent className="max-w-md gap-0 p-0">
          <DialogHeader className="bg-red-600 px-5 py-3 text-start text-white">
            <DialogTitle>{t("registration.documents.delete.title")}</DialogTitle>
            <DialogDescription className="sr-only">{toDelete?.name}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 p-5">
            <div className="rounded border bg-gray-50 p-2 text-sm">
              <span className="font-semibold">{toDelete ? typeLabel(toDelete.documentType) : ""}</span>
              {" - "}
              <bdi>{toDelete?.name}</bdi>
            </div>
            <p className="text-sm text-gray-600">{t("registration.documents.delete.message")}</p>
            <Field label={t("registration.documents.delete.reasonLabel")} required>
              <textarea
                className="min-h-[80px] w-full rounded border border-gray-300 p-2 text-sm outline-none focus:border-red-500"
                maxLength={300}
                value={reason}
                placeholder={t("registration.documents.delete.reasonPlaceholder")}
                onChange={(e) => setReason(e.target.value)}
              />
              <span className="text-xs text-gray-500">
                <bdi>{reason.trim().length}</bdi>/<bdi>300</bdi>
                {reason.trim().length < MIN_DELETE_REASON
                  ? ` - ${t("registration.documents.errors.reasonMin", { min: MIN_DELETE_REASON })}`
                  : ""}
              </span>
            </Field>
          </div>
          <DialogFooter className="border-t px-5 py-3">
            <Button variant="outline" size="sm" className="!px-4 !py-2" onClick={() => setToDelete(null)} disabled={deleting}>
              {t("registration.documents.actions.cancel")}
            </Button>
            <Button
              variant="danger"
              size="sm"
              className="!px-4 !py-2"
              onClick={confirmDelete}
              disabled={deleting || reason.trim().length < MIN_DELETE_REASON}
            >
              {deleting ? <Loader2 size={16} className="animate-spin" /> : null}
              {t("registration.documents.actions.confirmDelete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
});

export default PatientDocumentsPanel;
