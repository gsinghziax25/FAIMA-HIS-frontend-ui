"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiActivity, FiAlertTriangle, FiEye, FiEdit3, FiX } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import TimeConvert from "@/components/helper/TimeConverter";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import {
  useGetAdmissionByIdQuery,
  useRecordVitalsMutation,
  useGetVitalSessionsByAdmissionQuery,
} from "@/features/api/ipdApi";
import { useGetVitalTypeMasterQuery } from "@/features/api/vitalApi";
import AdmissionSearchPicker from "../ipdAdmission/components/AdmissionSearchPicker";
import InpatientPatientBanner from "../ipdAdmission/components/InpatientPatientBanner";
import SessionDetailDialog from "./components/SessionDetailDialog";
import BackButton from "@/components/layout/BackButton";
import { GoArrowLeft } from "react-icons/go";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// ---------------------------------------------------------------------------
// NEWS2 constants
// ---------------------------------------------------------------------------

// Canonical vital-type codes the backend's NEWS2 computation reads from
// (IPD_VitalSessionManager.ComputeNews2, HR and PULSE treated as the same
// parameter). Client-side nicety only — flags which rows feed the score, does
// not block submission when some are missing (backend already handles partial
// submissions, returning newsScore: null when fewer than 3 are present).
const CORE_NEWS2_CODES = new Set([
  "AVPU",
  "RR",
  "HR",
  "PULSE",
  "SBP",
  "TEMP",
  "SPO2",
]);

const AVPU_CODE = "AVPU";
const AVPU_OPTIONS = ["Alert", "Confusion", "Voice", "Pain", "Unresponsive"];

const isCoreCode = (code) =>
  CORE_NEWS2_CODES.has(String(code || "").toUpperCase());
const isAvpuCode = (code) => String(code || "").toUpperCase() === AVPU_CODE;

// riskLevel strings come verbatim from the backend (IPD_VitalSessionManager.ComputeNews2):
// "Low" | "Low-Medium" | "Medium" | "High" (or null when not enough parameters submitted).
const NEWS_RISK_STYLES = {
  Low: "bg-green-50 text-green-700 border-green-300",
  "Low-Medium": "bg-yellow-50 text-yellow-700 border-yellow-300",
  Medium: "bg-orange-50 text-orange-700 border-orange-300",
  High: "bg-red-50 text-red-700 border-red-300",
};

// ---------------------------------------------------------------------------
// Small shared bits
// ---------------------------------------------------------------------------

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1";

const NewsScoreBadge = ({ score, riskLevel, size = "md" }) => {
  const t = useT("ipd");
  const hasScore = score !== null && score !== undefined && riskLevel;
  const styles = hasScore
    ? NEWS_RISK_STYLES[riskLevel] || "bg-gray-100 text-gray-600 border-gray-300"
    : "bg-gray-100 text-gray-500 border-gray-300";
  const sizeClass =
    size === "lg" ? "px-4 py-2 text-base gap-2" : "px-2.5 py-0.5 text-xs gap-1";

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold whitespace-nowrap ${sizeClass} ${styles}`}
    >
      {hasScore ? (
        <>
          <span className={size === "lg" ? "text-xl font-bold" : "font-bold"}>
            {score}
          </span>
          <span>
            {t(`ipdVitals.risk.${keySlug(riskLevel)}`, { defaultValue: riskLevel })}
          </span>
        </>
      ) : (
        t("ipdVitals.notCalculated")
      )}
    </span>
  );
};

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
const IpdVitalsPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const searchParams = useSearchParams();
  const admissionId = searchParams.get("admissionId");

  const { data: admissionResp } = useGetAdmissionByIdQuery(
    { id: admissionId },
    { skip: !admissionId }
  );
  const admission = admissionResp?.data;

  // Catalog of vital types the recording form is built from — reuses OPD's
  // existing endpoint (same one used by opdNurse/add's useVitalSigns.js),
  // large page size since this is a small master list, not paginated here.
  const { data: vitalTypesResp, isLoading: catalogLoading } =
    useGetVitalTypeMasterQuery({
      pageNumber: 1,
      pageSize: 200,
    });
  const vitalTypes = useMemo(
    () => (vitalTypesResp?.data ?? []).filter((v) => v.isActive !== false),
    [vitalTypesResp]
  );

  const { data: historyResp, isLoading: historyLoading } =
    useGetVitalSessionsByAdmissionQuery(admissionId, { skip: !admissionId });
  const history = historyResp?.data ?? [];
  const historyById = useMemo(() => {
    const map = new Map();
    (history || []).forEach((s) => map.set(s.id, s));
    return map;
  }, [history]);

  const [recordVitals, { isLoading: submitting }] = useRecordVitalsMutation();

  // ── Form state ─────────────────────────────────────────────────────────
  const [formValues, setFormValues] = useState({});
  const [isOnSupplementalOxygen, setIsOnSupplementalOxygen] = useState(false);
  const [lastAlerts, setLastAlerts] = useState([]);
  const [viewSession, setViewSession] = useState(null);
  // When set, the form below is in "amend" mode: pre-filled from this session, and the new
  // recording links back to it via amendsSessionId rather than editing it in place (PUT was
  // removed server-side; see ClinicalAuditLog/IPD_ClinicalModules_Addendum_v1.sql).
  const [amendTarget, setAmendTarget] = useState(null);

  const startAmend = (session) => {
    const valuesByType = {};
    (session?.values ?? []).forEach((v) => {
      valuesByType[v.vitalTypeId] = v.value;
    });
    setFormValues(valuesByType);
    setIsOnSupplementalOxygen(Boolean(session?.isOnSupplementalOxygen));
    setAmendTarget(session);
    setLastAlerts([]);
  };

  const cancelAmend = () => {
    setAmendTarget(null);
    setFormValues({});
    setIsOnSupplementalOxygen(false);
  };

  const setFieldValue = (vitalTypeId, value) =>
    setFormValues((prev) => ({ ...prev, [vitalTypeId]: value }));

  // Most recent session's NEWS2 score for the header badge — history is
  // newest-first (see IPD_VitalSessionController.GetByAdmissionId).
  const latestSession = history[0] ?? null;

  const handleSubmit = async () => {
    if (!admissionId) return;

    const values = Object.entries(formValues)
      .filter(([, value]) => String(value ?? "").trim() !== "")
      .map(([vitalTypeId, value]) => ({
        vitalTypeId,
        value: String(value).trim(),
      }));

    if (values.length === 0) {
      handleApiError(t("ipdVitals.toast.enterOne"));
      return;
    }

    const currentUser = getCurrentUser();
    if (!currentUser?.id) {
      handleApiError(t("ipdVitals.toast.noUser"));
      return;
    }

    const payload = {
      admissionId,
      recordedBy: currentUser.id,
      isOnSupplementalOxygen,
      values,
      ...(amendTarget ? { amendsSessionId: amendTarget.id } : {}),
    };

    try {
      const result = await recordVitals(payload).unwrap();
      const data = result?.data ?? result;
      handleApiSuccess(amendTarget ? t("ipdVitals.toast.amended") : t("ipdVitals.toast.recorded"));

      const alerts = data?.alerts ?? [];
      setLastAlerts(alerts);

      // Reset the form for the next reading.
      setFormValues({});
      setIsOnSupplementalOxygen(false);
      setAmendTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const historyColumns = [
    {
      header: t("ipdVitals.history.columns.recordedAt"),
      accessor: "recordedOn",
      sortable: true,
      render: (row) => {
        const amended = row?.isAddendum && row?.amendedId ? historyById.get(row.amendedId) : null;
        return (
          <div className="text-sm leading-5">
            <div className="flex items-center gap-1.5">
              {TimeConvert({ utcDateTime: row?.recordedOn, showTime: true })}
              {row?.isAddendum && (
                <span className="inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold bg-purple-50 text-purple-700 border-purple-300 whitespace-nowrap">
                  {t("ipdVitals.history.amendment")}
                </span>
              )}
            </div>
            {row?.isAddendum && (
              <div className="text-xs text-gray-500 mt-0.5">
                {amended
                  ? t("ipdVitals.history.amendmentTo", {
                      time: TimeConvert({ utcDateTime: amended.recordedOn, showTime: true }),
                    })
                  : t("ipdVitals.history.amendmentToEarlier")}
              </div>
            )}
          </div>
        );
      },
    },
    {
      header: t("ipdVitals.history.columns.recordedBy"),
      accessor: "recordedByName",
      render: (row) => (
        <div className="text-sm leading-5">
          {row?.recordedByName || row?.recordedBy || "-"}
        </div>
      ),
    },
    {
      header: "NEWS2",
      accessor: "newsScore",
      render: (row) => (
        <NewsScoreBadge score={row?.newsScore} riskLevel={row?.newsRiskLevel} />
      ),
    },
    {
      header: t("ipdVitals.history.columns.abnormalValues"),
      accessor: "abnormalCount",
      render: (row) => {
        const count = (row?.values ?? []).filter((v) => v.isAbnormal).length;
        return count > 0 ? (
          <span className="inline-flex items-center gap-1 text-red-600 font-semibold text-sm">
            <FiAlertTriangle className="w-4 h-4" /> <bdi>{count}</bdi>
          </span>
        ) : (
          <span className="text-sm text-gray-400">0</span>
        );
      },
    },
    {
      header: t("common.actions"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3">
          <button
            title={t("ipdVitals.history.viewDetail")}
            onClick={() => setViewSession(row)}
            className="cursor-pointer transition hover:scale-110 text-(--primary-red)"
          >
            <FiEye className="w-5 h-5" />
          </button>
          <button
            title={t("ipdVitals.history.amendSession")}
            onClick={() => startAmend(row)}
            className="cursor-pointer transition hover:scale-110 text-primary"
          >
            <FiEdit3 className="w-5 h-5" />
          </button>
        </div>
      ),
    },
  ];

  if (!admissionId) {
    return (
      <AdmissionSearchPicker
        title={t("ipdVitals.picker.title")}
        description={t("ipdVitals.picker.description")}
        onSelect={(admission) =>
          router.replace(`/dashboard/ipdVitals?admissionId=${admission.id}`)
        }
      />
    );
  }

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between flex-wrap">
          <div className="mb-6 flex gap-3 ">
            <BackButton route="/dashboard/ipdVitals" />
            <div className="">
              <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
                <FiActivity className="w-5 h-5" /> {t("ipdVitals.title")}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-end">
              <p className="text-xs text-gray-500 mb-1">{t("ipdVitals.latestNews2")}</p>
              <NewsScoreBadge
                score={latestSession?.newsScore}
                riskLevel={latestSession?.newsRiskLevel}
                size="lg"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard/ipdVitals")}
            >
              <GiExitDoor className="w-5 h-5" /> {t("ipdVitals.exit")}
            </Button>
          </div>
        </div>

        {admission && <InpatientPatientBanner admission={admission} />}

        {/* ── Alerts banner from the most recent submission ────────────── */}
        {lastAlerts.length > 0 && (
          <div className="mb-6 space-y-2">
            {lastAlerts.map((a, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${
                  a.severity === "Critical"
                    ? "bg-red-50 border-red-300 text-red-700"
                    : "bg-orange-50 border-orange-300 text-orange-700"
                }`}
              >
                <FiAlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">
                    {t(`ipdVitals.severity.${keySlug(a.severity || "Alert")}`, {
                      defaultValue: a.severity || "Alert",
                    })}
                    {a.alertType ? ` — ${a.alertType}` : ""}:
                  </span>{" "}
                  {a.message}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Recording form ─────────────────────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-8">
          {amendTarget && (
            <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-purple-300 bg-purple-50 px-4 py-3 text-sm text-purple-800">
              <span>
                {t("ipdVitals.form.amending", {
                  time: TimeConvert({ utcDateTime: amendTarget.recordedOn, showTime: true }),
                })}
              </span>
              <button
                type="button"
                title={t("ipdVitals.form.cancelAmend")}
                onClick={cancelAmend}
                className="cursor-pointer shrink-0 text-purple-700 hover:text-purple-900"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
          )}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h2 className="text-lg font-semibold text-gray-800">
              {amendTarget ? t("ipdVitals.form.amendTitle") : t("ipdVitals.form.recordTitle")}
            </h2>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isOnSupplementalOxygen}
                onChange={(e) => setIsOnSupplementalOxygen(e.target.checked)}
                className="w-4 h-4 accent-primary cursor-pointer"
              />
              <span className="text-sm font-medium text-gray-700">
                {t("ipdVitals.form.onOxygen")}
              </span>
            </label>
          </div>

          {catalogLoading ? (
            <TableSkeleton rows={4} columns={2} />
          ) : vitalTypes.length === 0 ? (
            <p className="text-sm text-gray-500">{t("ipdVitals.form.noTypes")}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {vitalTypes.map((row) => {
                const core = isCoreCode(row.code);
                const avpu = isAvpuCode(row.code);
                return (
                  <div key={row.id}>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                      {row.name}
                      {row.unit ? (
                        <span className="text-gray-400 font-normal">
                          (<bdi>{row.unit}</bdi>)
                        </span>
                      ) : null}
                      {core && (
                        <span
                          title={t("ipdVitals.form.news2Tip")}
                          className="text-[10px] font-semibold text-blue-600 bg-blue-50 border border-blue-200 rounded px-1.5 py-0.5"
                        >
                          NEWS2
                        </span>
                      )}
                    </label>
                    {avpu ? (
                      <select
                        value={formValues[row.id] ?? ""}
                        onChange={(e) => setFieldValue(row.id, e.target.value)}
                        className={inputClass}
                      >
                        <option value="">{t("ipdVitals.selectLevel")}</option>
                        {AVPU_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {t(`ipdVitals.avpu.${keySlug(opt)}`, { defaultValue: opt })}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="number"
                        step="any"
                        value={formValues[row.id] ?? ""}
                        onChange={(e) => setFieldValue(row.id, e.target.value)}
                        placeholder={
                          row.referenceRangeMin != null &&
                          row.referenceRangeMax != null
                            ? `${row.referenceRangeMin} – ${row.referenceRangeMax}`
                            : ""
                        }
                        className={inputClass}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-end mt-6">
            <Button
              variant="danger"
              onClick={handleSubmit}
              disabled={submitting || catalogLoading}
            >
              {submitting
                ? t("common.saving")
                : amendTarget
                  ? t("ipdVitals.form.saveAmendment")
                  : t("ipdVitals.form.recordButton")}
            </Button>
          </div>
        </div>

        {/* ── History ────────────────────────────────────────────────── */}
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          {t("ipdVitals.history.title")}
        </h2>
        <div className="bg-white border border-gray-200 rounded-md grid grid-cols-1">
          <DataTable
            columns={historyColumns}
            data={history}
            cardShow
            pageName={t("ipdVitals.history.pageName")}
            showSearchAndFilter={false}
            showGlobalSearch={false}
            loading={historyLoading}
          />
        </div>
      </div>

      <SessionDetailDialog
        open={Boolean(viewSession)}
        onOpenChange={(open) => !open && setViewSession(null)}
        session={viewSession}
      />
    </>
  );
};

export default IpdVitalsPage;
