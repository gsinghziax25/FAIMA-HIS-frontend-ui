"use client";

import React, { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import { FiArrowDownCircle, FiArrowUpCircle } from "react-icons/fi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale, timeLocale } from "@/lib/i18n/format";
import { useGetRequiredVitalsQuery } from "@/features/api/vitalApi";
import PatientNameDisplay from "@/components/reuseableComponents/PatientNameDisplay";
import {
  useGetEDVitalSessionsByVisitQuery,
  useRecordEDVitalsMutation,
} from "@/features/api/edApi";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";

// ESI-based reassessment cadence (ENA/Emergency Nurses Association standard):
// Level 1 continuous/q5-15min, Level 2 hourly, Level 3 q2h, Level 4-5 q2-4h.
// The Track Board now actively tracks the "due" clock server-side (see
// ED_VisitDTO.NextReassessmentDue) — this hint stays here as inline guidance
// while recording vitals.
const REASSESSMENT_HINT = {
  1: "Continuous / at least every 5–15 min",
  2: "At least hourly for the first 4h, then q2h if stable",
  3: "At least every 2h for the first 4h, then q4h if stable",
  4: "At least every 2–4h",
  5: "At least every 2–4h",
};

const VitalsPanel = ({ open, onOpenChange, visit }) => {
  const t = useT("ed");
  const { lang } = useLocaleFormat();
  const currentUser = getCurrentUser();
  const edVisitId = visit?.id;

  const { data: requiredResp, isLoading: loadingTypes } = useGetRequiredVitalsQuery();
  const vitalTypes = requiredResp?.vitals ?? [];

  const { data: sessionsResp, isFetching: loadingHistory } = useGetEDVitalSessionsByVisitQuery(
    edVisitId,
    { skip: !edVisitId || !open }
  );
  const sessions = sessionsResp?.data ?? [];

  const [recordVitals, { isLoading: saving }] = useRecordEDVitalsMutation();
  const [values, setValues] = useState({});

  const setValue = (vitalTypeId, value) =>
    setValues((prev) => ({ ...prev, [vitalTypeId]: value }));

  const isOutOfRange = (vitalType, rawValue) => {
    if (rawValue === "" || rawValue == null) return null;
    const numeric = Number(rawValue);
    if (Number.isNaN(numeric)) return null;
    if (vitalType.referenceRangeMin != null && numeric < vitalType.referenceRangeMin) return "LOW";
    if (vitalType.referenceRangeMax != null && numeric > vitalType.referenceRangeMax) return "HIGH";
    return null;
  };

  const hasAnyValue = useMemo(
    () => Object.values(values).some((v) => v !== "" && v != null),
    [values]
  );

  const historyRows = useMemo(() => {
    if (!sessions.length) return [];
    return sessions.flatMap((session) =>
      (session.vitalValues || []).map((v) => ({
        id: v.id,
        vitalTypeName: v.vitalTypeName,
        value: `${v.value ?? ""} ${v.unit ?? ""}`.trim(),
        isAbnormal: v.isAbnormal,
        recordedAt: session.recordedOn
          ? (() => {
              const d = new Date(
                session.recordedOn.includes("Z") ? session.recordedOn : session.recordedOn + "Z"
              );
              return `${d.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "short" })}, ${d.toLocaleTimeString(
                timeLocale(lang),
                { hour: "numeric", minute: "2-digit", hour12: true }
              )}`;
            })()
          : "-",
        recordedByName: session.recordedByName || "-",
      }))
    );
  }, [sessions, lang]);

  const historyColumns = [
    {
      header: t("edVitals.columns.vital"),
      accessor: "vitalTypeName",
      render: (row) => <span className="font-medium text-gray-800">{row.vitalTypeName}</span>,
    },
    {
      header: t("edVitals.columns.value"),
      accessor: "value",
      render: (row) =>
        row.isAbnormal ? (
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-red-600">
            <bdi>{row.value}</bdi>
            <FiArrowUpCircle size={14} />
          </span>
        ) : (
          <span className="text-sm text-gray-800"><bdi>{row.value}</bdi></span>
        ),
    },
    {
      header: t("edVitals.columns.recordedAt"),
      accessor: "recordedAt",
      render: (row) => <span className="text-sm text-gray-600"><bdi>{row.recordedAt}</bdi></span>,
    },
    {
      header: t("edVitals.columns.recordedBy"),
      accessor: "recordedByName",
      render: (row) => <span className="text-sm text-gray-600">{row.recordedByName}</span>,
    },
  ];

  const handleSubmit = async () => {
    const vitals = vitalTypes
      .map((vt) => ({ vitalTypeId: vt.id, value: values[vt.id], unit: vt.unit }))
      .filter((v) => v.value !== "" && v.value != null);

    if (vitals.length === 0) {
      handleApiError(t("edVitals.enterOne"));
      return;
    }

    try {
      await recordVitals({
        edVisitId,
        recordedBy: currentUser?.id,
        vitals,
      }).unwrap();
      handleApiSuccess(t("edVitals.success"));
      setValues({});
    } catch (error) {
      handleApiError(error?.data || error, t("edVitals.failed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edVitals.title")}</DialogTitle>
          {visit?.patientName && (
            <PatientNameDisplay
              dark
              className="mt-1"
              nameClassName="text-sm text-white/80"
              name={`${visit.patientName} ${visit.patientMRN ? `(${visit.patientMRN})` : ""}`}
              nameArabic={visit.patientNameArabic}
            />
          )}
          {visit?.esiLevel && (
            <p className="text-xs text-white/70 mt-1">
              {t("edVitals.reassessmentLine", {
                level: visit.esiLevel,
                hint: t(`edVitals.hint.level${visit.esiLevel}`, { defaultValue: REASSESSMENT_HINT[visit.esiLevel] }),
              })}
            </p>
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">
              {t("edVitals.recordNew")}
            </p>
            {loadingTypes ? (
              <p className="text-sm text-gray-400">{t("edVitals.loadingTypes")}</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {vitalTypes.map((vt) => {
                  const status = isOutOfRange(vt, values[vt.id]);
                  return (
                    <div key={vt.id}>
                      <label className="block text-xs text-gray-500 mb-1">
                        {vt.name} {vt.unit ? `(${vt.unit})` : ""}
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          value={values[vt.id] ?? ""}
                          onChange={(e) => setValue(vt.id, e.target.value)}
                          placeholder={
                            vt.referenceRangeMin != null && vt.referenceRangeMax != null
                              ? `\u2066${vt.referenceRangeMin}–${vt.referenceRangeMax}\u2069`
                              : ""
                          }
                          className={`${inputClass} ${
                            status ? "border-red-400 text-red-600 font-semibold pe-7" : ""
                          }`}
                        />
                        {status && (
                          <span className="absolute end-2 top-1/2 -translate-y-1/2 text-red-500">
                            {status === "HIGH" ? (
                              <FiArrowUpCircle size={14} />
                            ) : (
                              <FiArrowDownCircle size={14} />
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="flex justify-end mt-4">
              <Button type="button" variant="danger" onClick={handleSubmit} disabled={saving || !hasAnyValue}>
                {saving ? t("common.saving") : t("edVitals.record")}
              </Button>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">
              {t("edVitals.history")}
            </p>
            {loadingHistory ? (
              <p className="text-sm text-gray-400">{t("edVitals.loadingHistory")}</p>
            ) : historyRows.length > 0 ? (
              <DataTable
                columns={historyColumns}
                data={historyRows}
                height="auto"
                cardShow="true"
                showSearchAndFilter={false}
                showGlobalSearch={false}
              />
            ) : (
              <p className="text-sm text-gray-400">{t("edVitals.empty")}</p>
            )}
          </div>
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VitalsPanel;
