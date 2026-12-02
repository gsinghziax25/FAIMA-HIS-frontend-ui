"use client";

/**
 * Print dialog for one patient-identification artefact, with audit.
 *
 * Props
 *  - open / onOpenChange   controlled visibility
 *  - patient               patient DTO of GET api/Patient/{id} (must include id and mrnNumber)
 *  - entityName            facility name printed on the artefacts
 *  - documentType          'Card' | 'Wristband' | 'Label' | 'RegistrationForm' | 'ConsentForm'
 *  - extra                 optional { addresses, coverages, consents, forms | noticeTitle/noticeText/version, language }
 *                          addresses/coverages/consents feed the registration form; the consent fields feed the consent form
 *
 * Behaviour: the language (EN / AR / both) drives a live preview. On Print the dialog first asks the server whether
 * this document type was printed before (GET .../status). If so a reprint REASON (min 5 chars) is mandatory. The print
 * is logged (POST .../log) BEFORE the printer dialog opens, so an unaudited print can never happen. The print itself is
 * an isolated iframe carrying only the print stylesheet.
 */
import React, { useMemo, useRef, useState } from "react";
import { AlertTriangle, ChevronDown, History, Loader2, Printer } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { handleApiError } from "@/utils/apiErrorHandler";
import { useGetPrintHistoryQuery, useGetPrintStatusQuery, useLogPrintMutation } from "@/features/api/patientPrintApi";
import PatientCard from "./PatientCard";
import Wristband from "./Wristband";
import PatientLabel from "./PatientLabel";
import RegistrationFormPrint from "./RegistrationFormPrint";
import ConsentFormPrint from "./ConsentFormPrint";
import { PRINT_CSS } from "./printStyles";
import { printHtml } from "./printFrame";
import { PREVIEW_ZOOM, formatDateTime, fullNameEn, mrnOf } from "./printUtils";

const MIN_REASON = 5;
const LANGUAGES = ["en", "ar", "both"];

export default function PrintPatientDialog({ open, onOpenChange, patient, entityName = "", documentType = "Card", extra = {} }) {
  const t = useT("patient");
  const tr = (key, opts) => t(`registration.print.${key}`, opts);

  const [language, setLanguage] = useState(extra?.language || "both");
  const [copies, setCopies] = useState(1);
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [serverWantsReason, setServerWantsReason] = useState(false);
  const printRef = useRef(null);

  const patientId = patient?.id;
  const skip = !open || !patientId;
  const { data: statusRes, isFetching: statusLoading, isError: statusError } = useGetPrintStatusQuery(patientId, {
    skip,
    refetchOnMountOrArgChange: true,
  });
  const { data: historyRes, isFetching: historyLoading } = useGetPrintHistoryQuery(patientId, { skip: skip || !historyOpen });
  const [logPrint] = useLogPrintMutation();

  const status = useMemo(
    () => (statusRes?.data || []).find((s) => s.documentType === documentType),
    [statusRes, documentType]
  );
  const previouslyPrinted = (status?.count || 0) > 0;
  const needsReason = previouslyPrinted || serverWantsReason;
  const reasonValid = reason.trim().length >= MIN_REASON;

  const consentForms = extra?.forms;
  const hasConsentText = !!(
    (Array.isArray(consentForms) && consentForms.some((f) => f?.text)) || extra?.noticeText
  );
  const consentBlocked = documentType === "ConsentForm" && !hasConsentText;

  const docProps = { patient, entityName, language };
  const preview = (() => {
    switch (documentType) {
      case "Card":
        return <PatientCard {...docProps} />;
      case "Wristband":
        return <Wristband {...docProps} />;
      case "Label":
        return <PatientLabel {...docProps} copies={copies} />;
      case "RegistrationForm":
        return (
          <RegistrationFormPrint {...docProps} addresses={extra?.addresses} coverages={extra?.coverages} consents={extra?.consents} />
        );
      case "ConsentForm":
        return (
          <ConsentFormPrint
            {...docProps}
            forms={extra?.forms}
            noticeTitle={extra?.noticeTitle}
            noticeText={extra?.noticeText}
            version={extra?.version}
          />
        );
      default:
        return null;
    }
  })();

  const handlePrint = async () => {
    if (!patientId || printing) return;
    if (needsReason && !reasonValid) {
      setTouched(true);
      return;
    }
    setPrinting(true);
    try {
      try {
        await logPrint({
          patientId,
          documentType,
          language,
          reason: needsReason ? reason.trim() : undefined,
        }).unwrap();
      } catch (err) {
        const message = err?.data?.message || "";
        if (/reason/i.test(message)) setServerWantsReason(true);
        handleApiError(err);
        return; // never print an artefact that is not in the audit log
      }
      const html = printRef.current?.innerHTML;
      if (html) {
        await printHtml({
          html,
          title: `${tr(`docType.${documentType}`)} - ${mrnOf(patient)}`,
          documentType,
          language,
        });
      }
      setReason("");
      setTouched(false);
      setServerWantsReason(false);
    } finally {
      setPrinting(false);
    }
  };

  const handleOpenChange = (next) => {
    if (!next) {
      setReason("");
      setTouched(false);
      setServerWantsReason(false);
    }
    onOpenChange?.(next);
  };

  const history = historyRes?.data || [];
  const reasonError = touched && needsReason && !reasonValid;
  const canPrint = !!patient && !printing && !statusLoading && !consentBlocked && (!needsReason || reasonValid);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-4xl max-h-[92vh] overflow-hidden p-0 gap-0">
        <DialogHeader className="shrink-0 bg-primary px-6 py-4">
          <DialogTitle className="text-lg font-semibold text-white flex items-center gap-2">
            <Printer className="size-5" />
            {tr("dialog.title", { doc: tr(`docType.${documentType}`) })}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-200">
            {fullNameEn(patient)} <span aria-hidden>·</span> <bdi>{mrnOf(patient)}</bdi>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {/* Language chooser */}
          <div className="flex flex-wrap items-end gap-6">
            <div>
              <div className="text-sm font-medium text-gray-700 mb-1.5">{tr("dialog.language")}</div>
              <div className="inline-flex rounded-md border border-gray-300 overflow-hidden" role="radiogroup" aria-label={tr("dialog.language")}>
                {LANGUAGES.map((lng) => (
                  <button
                    key={lng}
                    type="button"
                    role="radio"
                    aria-checked={language === lng}
                    onClick={() => setLanguage(lng)}
                    className={`px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      language === lng ? "bg-primary text-white" : "bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {tr(`dialog.lang.${lng}`)}
                  </button>
                ))}
              </div>
            </div>
            {documentType === "Label" && (
              <div>
                <label htmlFor="pp-copies" className="text-sm font-medium text-gray-700 mb-1.5 block">
                  {tr("dialog.copies")}
                </label>
                <input
                  id="pp-copies"
                  type="number"
                  min={1}
                  max={50}
                  value={copies}
                  onChange={(e) => setCopies(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
                  className="h-9 w-20 rounded-md border border-gray-300 px-2 text-sm"
                />
              </div>
            )}
            {status?.lastPrintedOn && (
              <div className="text-xs text-gray-500 pb-1.5">
                {tr("dialog.lastPrinted", { times: status.count, date: formatDateTime(status.lastPrintedOn) })}
              </div>
            )}
          </div>

          {/* Reprint reason (mandatory) */}
          {statusError && !serverWantsReason && (
            <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">{tr("dialog.statusError")}</div>
          )}
          {needsReason && (
            <div className="rounded-md border border-amber-300 bg-amber-50 p-3">
              <div className="flex items-start gap-2 text-sm text-amber-900">
                <AlertTriangle className="size-4 mt-0.5 shrink-0" />
                <span>{tr("dialog.reprintWarning")}</span>
              </div>
              <label htmlFor="pp-reason" className="mt-2 block text-sm font-medium text-gray-800">
                {tr("dialog.reason")} <span className="text-red-500">*</span>
              </label>
              <textarea
                id="pp-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value.slice(0, 250))}
                rows={2}
                maxLength={250}
                placeholder={tr("dialog.reasonPlaceholder")}
                aria-invalid={reasonError}
                className={`mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm ${reasonError ? "border-red-500" : "border-gray-300"}`}
              />
              <div className="mt-0.5 flex justify-between text-xs">
                <span className={reasonError ? "text-red-600" : "text-gray-500"}>{tr("dialog.reasonHint", { min: MIN_REASON })}</span>
                <span className="text-gray-500">
                  <bdi>{reason.length}/250</bdi>
                </span>
              </div>
            </div>
          )}

          {consentBlocked && (
            <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">{tr("dialog.noConsentText")}</div>
          )}

          {/* Live preview */}
          <div>
            <div className="text-sm font-medium text-gray-700 mb-1.5">{tr("dialog.preview")}</div>
            <div className="rounded-md bg-gray-200 p-4 overflow-auto max-h-[46vh]">
              <style>{PRINT_CSS}</style>
              <div
                className="mx-auto w-fit bg-white shadow"
                style={{
                  zoom: PREVIEW_ZOOM[documentType] || 1,
                  "--pp-gap": "4mm",
                  "--pp-a4-w": "210mm",
                  "--pp-a4-pad": "12mm",
                }}
              >
                <div ref={printRef}>{preview}</div>
              </div>
            </div>
          </div>

          {/* Print history */}
          <div className="rounded-md border border-gray-200">
            <button
              type="button"
              onClick={() => setHistoryOpen((v) => !v)}
              aria-expanded={historyOpen}
              className="flex w-full items-center justify-between px-3 py-2 text-sm font-medium text-gray-700 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <History className="size-4" />
                {tr("dialog.history")}
              </span>
              <ChevronDown className={`size-4 transition-transform ${historyOpen ? "rotate-180" : ""}`} />
            </button>
            {historyOpen && (
              <div className="border-t border-gray-200 px-3 py-2 text-sm">
                {historyLoading ? (
                  <div className="flex items-center gap-2 text-gray-500"><Loader2 className="size-4 animate-spin" />{tr("dialog.loading")}</div>
                ) : history.length === 0 ? (
                  <div className="text-gray-500">{tr("dialog.historyEmpty")}</div>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {history.map((h) => (
                      <li key={h.id} className="py-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                        <span className="font-medium">{tr(`docType.${h.documentType}`)}</span>
                        <span className={`rounded px-1.5 text-xs ${h.isReprint ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}>
                          {h.isReprint ? tr("dialog.reprint") : tr("dialog.firstPrint")}
                        </span>
                        <span className="text-gray-500"><bdi>{formatDateTime(h.printedOn)}</bdi></span>
                        {h.printedByName ? <span className="text-gray-500">{h.printedByName}</span> : null}
                        {h.reason ? <span className="w-full text-gray-600">{tr("dialog.reasonLabel")}: {h.reason}</span> : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="shrink-0 border-t border-gray-200 px-6 py-3">
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={printing}>
            {tr("dialog.close")}
          </Button>
          <Button type="button" variant="danger" onClick={handlePrint} disabled={!canPrint}>
            {printing ? <Loader2 className="animate-spin" /> : <Printer />}
            {needsReason ? tr("dialog.reprintBtn") : tr("dialog.printBtn")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
