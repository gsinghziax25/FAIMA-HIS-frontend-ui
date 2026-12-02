"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  FiPlus,
  FiCheck,
  FiPause,
  FiXCircle,
  FiAlertTriangle,
  FiEdit3,
} from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import TimeConvert from "@/components/helper/TimeConverter";
import Select from "@/components/ui/Select";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { useMedicineList } from "@/hooks/useAsyncOptions/useMedicineList";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { useDoctorByIdQuery } from "@/features/api/doctorApi";
import {
  useGetRouteOfAdministrationMasterQuery,
  useGetFrequencyMasterQuery,
} from "@/features/api/opdMasterApi";
import { useGetAdmissionByIdQuery } from "@/features/api/ipdApi";
import {
  useGetMedicationOrdersByAdmissionQuery,
  useCreateMedicationOrderMutation,
  useDiscontinueMedicationOrderMutation,
  useGetMedicationAdministrationsByAdmissionQuery,
  useAdministerMedicationDoseMutation,
} from "@/features/api/ipdMedicationApi";
import { useCheckPrescriptionSafetyMutation } from "@/features/api/opdWorkflowApi";
import AdmissionSearchPicker from "../ipdAdmission/components/AdmissionSearchPicker";
import InpatientPatientBanner from "../ipdAdmission/components/InpatientPatientBanner";

// ---------------------------------------------------------------------------
// Small local helpers
// ---------------------------------------------------------------------------

// datetime-local inputs need "YYYY-MM-DDTHH:mm" in the *local* timezone — same
// helper/reasoning as ipdAdmission/page.jsx's nowLocalDatetimeInput, duplicated
// here since this is a standalone page, not shared state with that form.
const nowLocalDatetimeInput = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const isSameLocalDay = (dateStr, reference = new Date()) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === reference.getFullYear() &&
    d.getMonth() === reference.getMonth() &&
    d.getDate() === reference.getDate()
  );
};

const isOverdueScheduled = (row) => {
  if (row?.status !== "Scheduled" || !row?.scheduledDateTime) return false;
  const d = new Date(row.scheduledDateTime);
  return !Number.isNaN(d.getTime()) && d.getTime() < Date.now();
};

const orderStatusStyles = (status) => {
  const value = status || "Active";
  const styles =
    value === "Discontinued"
      ? "bg-red-50 text-red-700 border-red-200"
      : value === "Held"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : value === "Completed"
          ? "bg-gray-100 text-gray-700 border-gray-300"
          : "bg-green-50 text-green-700 border-green-200";
  return { value, styles };
};

const marStatusStyles = (status) => {
  const value = status || "Scheduled";
  const styles =
    value === "Given"
      ? "bg-green-50 text-green-700 border-green-200"
      : value === "Held"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : value === "Refused"
          ? "bg-red-50 text-red-700 border-red-200"
          : value === "Missed"
            ? "bg-red-100 text-red-800 border-red-300"
            : value === "Cancelled"
              ? "bg-gray-100 text-gray-500 border-gray-300"
              : "bg-blue-50 text-blue-700 border-blue-200"; // Scheduled
  return { value, styles };
};

// group: dictionary group for the label ("orderStatus" | "doseStatus"); value stays English.
const StatusBadge = ({ status, styleFn, group }) => {
  const t = useT("ipd");
  const { value, styles } = styleFn(status);
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles}`}
    >
      {t(`mar.${group}.${keySlug(value)}`, { defaultValue: value })}
    </span>
  );
};

const PrnBadge = () => {
  const t = useT("ipd");
  return (
    <span
      title={t("mar.prn.tooltip")}
      className="inline-block rounded-full border px-2 py-0.5 text-xs font-semibold bg-purple-50 text-purple-700 border-purple-300"
    >
      {t("mar.prn.label")}
    </span>
  );
};

const inputClass =
  "w-full px-4 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1";
const textareaClass =
  "w-full px-4 py-3 border border-gray-300 rounded-lg h-20 outline-none transition focus:outline-none focus:ring-primary focus:ring-1";

// ---------------------------------------------------------------------------
// Reason prompt dialog — shared by Discontinue Order / Hold Dose / Refuse Dose.
// Structurally identical in all three cases (title + required reason textarea
// + confirm/cancel), so kept as one small hand-rolled dialog (mirrors
// ipdAdmission/page.jsx's DischargeAdmissionModal plain-state pattern) rather
// than three near-duplicate components.
// ---------------------------------------------------------------------------
const ReasonDialog = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  submitting = false,
  onConfirm,
}) => {
  const t = useT("ipd");
  const [reason, setReason] = useState("");

  React.useEffect(() => {
    if (open) setReason("");
  }, [open]);

  const handleConfirm = async () => {
    if (!reason.trim()) {
      handleApiError(t("mar.reasonDialog.reasonRequired"));
      return;
    }
    await onConfirm(reason.trim());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {title}
          </DialogTitle>
          {description && (
            <p className="text-sm text-white/80 mt-1">{description}</p>
          )}
        </div>
        <div className="p-6">
          <label className="block font-medium mb-2 md:text-sm lg:text-base">
            {t("mar.reasonDialog.reasonLabel")}<span className="text-red-500">*</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={textareaClass}
            autoFocus
          />
        </div>
        <div className="border-t p-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting ? t("common.saving") : confirmLabel || t("common.confirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ---------------------------------------------------------------------------
// Give Dose dialog — the one MAR action that needs more than a reason (the
// nurse can edit the actually-given dose away from what was ordered), so it
// gets its own small dialog rather than reusing ReasonDialog.
// ---------------------------------------------------------------------------
const GiveDoseDialog = ({ open, onOpenChange, row, order, submitting, onConfirm }) => {
  const t = useT("ipd");
  const [doseGiven, setDoseGiven] = useState("");
  const [notes, setNotes] = useState("");

  React.useEffect(() => {
    if (open) {
      setDoseGiven(order?.dose || "");
      setNotes("");
    }
  }, [open, order]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("mar.give.title")}
          </DialogTitle>
          {order?.medicineName && (
            <p className="text-sm text-white/80 mt-1">
              {order.medicineName}
              {row?.scheduledDateTime
                ? ` — ${t("mar.give.scheduledAt", {
                  time: TimeConvert({
                    utcDateTime: row.scheduledDateTime,
                    showTime: true,
                  }),
                })}`
                : ""}
            </p>
          )}
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("mar.give.doseGiven")}<span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={doseGiven}
              onChange={(e) => setDoseGiven(e.target.value)}
              className={inputClass}
              placeholder={t("mar.dosePlaceholder")}
            />
            <p className="text-xs text-gray-400 mt-1">
              {t("mar.give.doseHint")}
            </p>
          </div>
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("mar.give.notesOptional")}
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={textareaClass}
            />
          </div>
        </div>
        <div className="border-t p-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={submitting}
            onClick={async () => {
              if (!doseGiven.trim()) {
                handleApiError(t("mar.give.doseRequired"));
                return;
              }
              await onConfirm({ doseGiven: doseGiven.trim(), notes: notes.trim() || null });
            }}
          >
            {submitting ? t("common.saving") : t("mar.give.confirmGiven")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ---------------------------------------------------------------------------
// Add Order dialog
// ---------------------------------------------------------------------------
const emptyOrderForm = () => ({
  medicineId: "",
  medicineLabel: "",
  dose: "",
  routeId: "",
  frequencyId: "",
  isPRN: false,
  startDate: nowLocalDatetimeInput(),
  endDate: "",
  instructions: "",
  orderingPhysicianId: "",
  orderingPhysicianLabel: "",
});

// Drug-allergy / drug-interaction / formulary check — reuses the same
// clinical-decision-support engine OPD already calls before a prescription
// (OPDWorkflowManager.CheckPrescriptionSafetyAsync), which is patient-scoped
// (not OPD-visit-scoped), so it works unchanged for an IPD medication order.
// OPVisitId is a required field on the request DTO but is never read inside
// the check logic itself — Guid.Empty is safe to send from an IPD context.
const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";

const SEVERITY_ALERT_STYLES = {
  Contraindicated: "bg-red-50 border-red-300 text-red-800",
  LifeThreatening: "bg-red-50 border-red-300 text-red-800",
  Severe: "bg-red-50 border-red-300 text-red-800",
  Major: "bg-orange-50 border-orange-300 text-orange-800",
  Moderate: "bg-amber-50 border-amber-300 text-amber-800",
  Minor: "bg-amber-50 border-amber-300 text-amber-800",
};

const SafetyAlertBanner = ({ alerts }) => {
  const t = useT("ipd");
  if (!alerts?.length) return null;
  return (
    <div className="space-y-2">
      {alerts.map((a, i) => (
        <div
          key={i}
          className={`border rounded-md px-3 py-2 flex items-start gap-2 text-sm ${SEVERITY_ALERT_STYLES[a.severity] || "bg-amber-50 border-amber-300 text-amber-800"
            }`}
        >
          <FiAlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">
              {t(a.isBlocking ? "mar.safety.headingBlocked" : "mar.safety.headingWarning", {
                type: t(`mar.safety.alertType.${keySlug(a.alertType)}`, {
                  defaultValue: a.alertType,
                }),
                severity: t(`mar.safety.severity.${keySlug(a.severity)}`, {
                  defaultValue: a.severity,
                }),
              })}
            </span>{" "}
            {a.description}
            {a.management && <div className="mt-0.5 text-xs">{a.management}</div>}
          </div>
        </div>
      ))}
    </div>
  );
};

const providerOptionLabel = (p) => {
  if (!p) return "";
  const name = p?.providerName || p?.name || p?.userName || "";
  return p?.specializationName ? `${name} (${p.specializationName})` : name;
};

// amendOf: the original order row being corrected, or null for a plain new order. When set,
// the form is pre-filled from it and the submitted order links back via isAddendum/amendedId —
// the original row itself is never edited in place (PUT was removed server-side; see
// ClinicalAuditLog/IPD_ClinicalModules_Addendum_v1.sql on the backend).
const AddOrderDialog = ({ open, onOpenChange, admissionId, patientId, routeOptions, frequencyOptions, amendOf }) => {
  const t = useT("ipd");
  const [form, setForm] = useState(emptyOrderForm);
  const [createMedicationOrder, { isLoading: submitting }] =
    useCreateMedicationOrderMutation();
  const [checkPrescriptionSafety, { isLoading: checkingSafety }] =
    useCheckPrescriptionSafetyMutation();
  const [safetyAlerts, setSafetyAlerts] = useState([]);
  const [hasBlockingAlerts, setHasBlockingAlerts] = useState(false);

  const loadMedicines = useMedicineList();
  const loadPhysicians = useProviderMasterList();

  const { data: physicianData } = useDoctorByIdQuery(
    { id: form.orderingPhysicianId },
    {
      skip:
        !open ||
        !form.orderingPhysicianId ||
        Boolean(form.orderingPhysicianLabel),
    }
  );

  React.useEffect(() => {
    if (physicianData?.data && !form.orderingPhysicianLabel) {
      const doc = physicianData.data;
      const label = providerOptionLabel(doc);
      if (label) {
        setForm((prev) => ({
          ...prev,
          orderingPhysicianLabel: label,
        }));
      }
    }
  }, [physicianData, form.orderingPhysicianLabel]);

  React.useEffect(() => {
    if (open) {
      setForm(
        amendOf
          ? {
            medicineId: amendOf.medicineId || "",
            medicineLabel: amendOf.medicineName || "",
            dose: amendOf.dose || "",
            routeId: amendOf.routeId || "",
            frequencyId: amendOf.frequencyId || "",
            isPRN: Boolean(amendOf.isPRN),
            startDate: nowLocalDatetimeInput(),
            endDate: "",
            instructions: amendOf.instructions || "",
            orderingPhysicianId: amendOf.orderingPhysicianId || "",
            orderingPhysicianLabel:
              amendOf.orderingPhysicianName ||
              amendOf.providerName ||
              amendOf.doctorName ||
              amendOf.orderingPhysician ||
              "",
          }
          : emptyOrderForm()
      );
      setSafetyAlerts([]);
      setHasBlockingAlerts(false);
    }
  }, [open, amendOf]);

  // Re-run the safety check every time the selected medicine changes — this
  // is the "doctor prescribes a drug -> EMR checks patient's allergy ->
  // warning appears" flow, checked as soon as the drug is picked rather than
  // only at submit time so the prescriber sees it while still filling the form.
  React.useEffect(() => {
    if (!form.medicineId || !patientId) {
      setSafetyAlerts([]);
      setHasBlockingAlerts(false);
      return;
    }
    let cancelled = false;
    checkPrescriptionSafety({
      patientId,
      opVisitId: EMPTY_GUID,
      medicineIds: [form.medicineId],
    })
      .unwrap()
      .then((result) => {
        if (cancelled) return;
        const data = result?.data ?? result;
        setSafetyAlerts(data?.alerts || []);
        setHasBlockingAlerts(Boolean(data?.hasBlockingAlerts));
      })
      .catch(() => {
        if (!cancelled) {
          setSafetyAlerts([]);
          setHasBlockingAlerts(false);
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.medicineId, patientId]);

  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async () => {
    const missing = [];
    if (!form.medicineId) missing.push(t("mar.fields.medicine"));
    if (!form.dose?.trim()) missing.push(t("mar.fields.dose"));
    if (!form.routeId) missing.push(t("mar.fields.route"));
    if (!form.frequencyId) missing.push(t("mar.fields.frequency"));
    if (!form.startDate) missing.push(t("mar.fields.startDate"));
    if (!form.orderingPhysicianId) missing.push(t("mar.fields.orderingPhysician"));

    if (missing.length) {
      handleApiError(
        t("mar.addDialog.missing", { fields: missing.join(t("mar.listSeparator")) })
      );
      return;
    }

    if (hasBlockingAlerts) {
      handleApiError(t("mar.addDialog.blocked"));
      return;
    }

    const payload = buildCreatePayload({
      admissionId,
      medicineId: form.medicineId,
      dose: form.dose.trim(),
      routeId: form.routeId,
      frequencyId: form.frequencyId,
      isPRN: form.isPRN,
      startDate: new Date(form.startDate).toISOString(),
      endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
      instructions: form.instructions?.trim() || null,
      orderingPhysicianId: form.orderingPhysicianId,
      orderDate: new Date().toISOString(),
      // Status is backend-managed — every order created here starts "Active";
      // later transitions (Held/Discontinued/Completed) happen via the
      // discontinue action or MAR-driven workflows, not this form.
      ...(amendOf ? { isAddendum: true, amendedId: amendOf.id } : {}),
    });

    try {
      await createMedicationOrder(payload).unwrap();
      handleApiSuccess(
        amendOf ? t("mar.addDialog.amendedSaved") : t("mar.addDialog.created")
      );
      onOpenChange(false);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {amendOf ? t("mar.addDialog.amendTitle") : t("mar.addDialog.addTitle")}
          </DialogTitle>
          {amendOf && (
            <p className="text-sm text-white/80 mt-1">
              {t("mar.addDialog.amendNote", {
                medicine: amendOf.medicineName,
                dose: amendOf.dose,
              })}
            </p>
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("mar.fields.medicine")}<span className="text-red-500">*</span>
            </label>
            <Select
              loadOptions={loadMedicines}
              getOptionValue={(m) => m.id}
              getOptionLabel={(m) => m?.name || m?.medicineName || m?.drugName || "-"}
              value={form.medicineId}
              onChange={(value, raw) =>
                setForm((prev) => ({
                  ...prev,
                  medicineId: value || "",
                  medicineLabel: raw?.name || raw?.medicineName || raw?.drugName || "",
                }))
              }
              defaultOptions={
                form.medicineId && form.medicineLabel
                  ? [{ id: form.medicineId, name: form.medicineLabel }]
                  : []
              }
              placeholder={t("mar.addDialog.searchMedicine")}
              searchPlaceholder={t("mar.addDialog.searchMedicine")}
            />
            {checkingSafety && (
              <p className="text-xs text-gray-400 mt-1">{t("mar.addDialog.checking")}</p>
            )}
          </div>

          <SafetyAlertBanner alerts={safetyAlerts} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("mar.fields.dose")}<span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.dose}
                onChange={(e) => setField("dose", e.target.value)}
                placeholder={t("mar.dosePlaceholder")}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("mar.fields.route")}<span className="text-red-500">*</span>
              </label>
              <Select
                options={routeOptions}
                value={form.routeId}
                onChange={(value) => setField("routeId", value)}
                placeholder={t("mar.addDialog.selectRoute")}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("mar.fields.frequency")}<span className="text-red-500">*</span>
              </label>
              <Select
                options={frequencyOptions}
                value={form.frequencyId}
                onChange={(value) => setField("frequencyId", value)}
                placeholder={t("mar.addDialog.selectFrequency")}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-3 cursor-pointer select-none w-fit">
                <input
                  type="checkbox"
                  checked={form.isPRN}
                  onChange={(e) => setField("isPRN", e.target.checked)}
                  className="w-5 h-5 accent-primary cursor-pointer"
                />
                <span className="font-medium md:text-sm lg:text-base">
                  {t("mar.fields.prn")}
                </span>
              </label>
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("mar.fields.startDateTime")}<span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={form.startDate}
                onChange={(e) => setField("startDate", e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("mar.fields.endDate")}
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setField("endDate", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("mar.fields.orderingPhysician")}<span className="text-red-500">*</span>
            </label>
            <Select
              loadOptions={loadPhysicians}
              getOptionValue={(p) => p.id}
              getOptionLabel={providerOptionLabel}
              value={form.orderingPhysicianId}
              onChange={(value, raw) =>
                setForm((prev) => ({
                  ...prev,
                  orderingPhysicianId: value || "",
                  orderingPhysicianLabel: providerOptionLabel(raw) || "",
                }))
              }
              defaultOptions={
                form.orderingPhysicianId && form.orderingPhysicianLabel
                  ? [
                    {
                      id: form.orderingPhysicianId,
                      providerName: form.orderingPhysicianLabel,
                    },
                  ]
                  : []
              }
              placeholder={t("mar.addDialog.selectPhysician")}
              searchPlaceholder={t("mar.addDialog.searchPhysicians")}
            />
          </div>

          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("mar.fields.instructions")}
            </label>
            <textarea
              value={form.instructions}
              onChange={(e) => setField("instructions", e.target.value)}
              className={textareaClass}
            />
          </div>
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleSubmit}
            disabled={submitting || hasBlockingAlerts}
            title={hasBlockingAlerts ? t("mar.addDialog.resolveAlert") : undefined}
          >
            {submitting
              ? t("common.saving")
              : amendOf
                ? t("mar.addDialog.saveAmendment")
                : t("mar.addOrder")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
const IpdMedicationsPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const searchParams = useSearchParams();
  const admissionId = searchParams.get("admissionId");

  const { data: admission } = useGetAdmissionByIdQuery(
    { id: admissionId },
    { skip: !admissionId }
  );

  const { data: ordersData, isLoading: ordersLoading } =
    useGetMedicationOrdersByAdmissionQuery(admissionId, { skip: !admissionId });
  const { data: marData, isLoading: marLoading } =
    useGetMedicationAdministrationsByAdmissionQuery(admissionId, {
      skip: !admissionId,
    });

  const { data: routeMaster } = useGetRouteOfAdministrationMasterQuery();
  const { data: frequencyMaster } = useGetFrequencyMasterQuery();

  const routeOptions = useMemo(
    () =>
      (routeMaster?.data ?? []).map((r) => ({
        label: r.name || r.abbreviation || "-",
        value: r.id,
      })),
    [routeMaster]
  );
  const frequencyOptions = useMemo(
    () =>
      (frequencyMaster?.data ?? []).map((f) => ({
        label: f.name || f.abbreviation || "-",
        value: f.id,
      })),
    [frequencyMaster]
  );

  const orders = ordersData?.data ?? ordersData ?? [];
  const administrations = marData?.data ?? marData ?? [];

  const ordersById = useMemo(() => {
    const map = new Map();
    (orders || []).forEach((o) => map.set(o.id, o));
    return map;
  }, [orders]);

  const [discontinueMedicationOrder, { isLoading: discontinuing }] =
    useDiscontinueMedicationOrderMutation();
  const [administerMedicationDose, { isLoading: administering }] =
    useAdministerMedicationDoseMutation();

  const [addOrderOpen, setAddOrderOpen] = useState(false);
  const [amendTarget, setAmendTarget] = useState(null);
  const [reasonDialog, setReasonDialog] = useState({
    open: false,
    mode: null, // "discontinue" | "hold" | "refuse"
    target: null,
  });
  const [giveDialog, setGiveDialog] = useState({ open: false, row: null });

  const openDiscontinue = (order) =>
    setReasonDialog({ open: true, mode: "discontinue", target: order });
  const openHold = (row) =>
    setReasonDialog({ open: true, mode: "hold", target: row });
  const openRefuse = (row) =>
    setReasonDialog({ open: true, mode: "refuse", target: row });
  const openGive = (row) => setGiveDialog({ open: true, row });
  const openAmend = (order) => setAmendTarget(order);

  const currentUserId = getCurrentUser()?.id || null;

  const handleReasonConfirm = async (reason) => {
    const { mode, target } = reasonDialog;
    try {
      if (mode === "discontinue") {
        await discontinueMedicationOrder({ id: target.id, reason }).unwrap();
        handleApiSuccess(t("mar.toast.orderDiscontinued"));
      } else if (mode === "hold" || mode === "refuse") {
        await administerMedicationDose({
          id: target.id,
          status: mode === "hold" ? "Held" : "Refused",
          administeredBy: currentUserId,
          statusReason: reason,
        }).unwrap();
        handleApiSuccess(
          mode === "hold" ? t("mar.toast.doseHeld") : t("mar.toast.doseRefused")
        );
      }
      setReasonDialog({ open: false, mode: null, target: null });
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleGiveConfirm = async ({ doseGiven, notes }) => {
    try {
      await administerMedicationDose({
        id: giveDialog.row.id,
        status: "Given",
        doseGiven,
        administeredBy: currentUserId,
        notes,
      }).unwrap();
      handleApiSuccess(t("mar.toast.doseGiven"));
      setGiveDialog({ open: false, row: null });
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const todayMar = useMemo(() => {
    // console.log("administrations data", administrations)
    return (administrations || [])
      .filter((row) => isSameLocalDay(row.scheduledDateTime))
      .slice()
      .sort(
        (a, b) => new Date(a.scheduledDateTime) - new Date(b.scheduledDateTime)
      );
  }, [administrations]);

  const orderColumns = [
    {
      header: t("mar.fields.medicine"),
      accessor: "medicineName",
      sortable: true,
      columnSearchable: true,
      render: (row) => {
        const amended = row?.isAddendum && row?.amendedId ? ordersById.get(row.amendedId) : null;
        return (
          <div className="max-w-50 text-sm leading-5">
            <div className="flex items-center gap-1.5 font-medium">
              {row?.medicineName || "-"}
              {row?.isAddendum && (
                <span className="inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold bg-purple-50 text-purple-700 border-purple-300 whitespace-nowrap">
                  {t("mar.amendment")}
                </span>
              )}
            </div>
            {row?.isAddendum && (
              <div className="text-xs text-gray-500 mt-0.5">
                {t("mar.amendmentTo", {
                  order: amended
                    ? `${amended.medicineName} ${amended.dose}`
                    : t("mar.earlierOrder"),
                })}
              </div>
            )}
          </div>
        );
      },
    },
    {
      header: t("mar.fields.dose"),
      accessor: "dose",
      render: (row) => <div className="text-sm leading-5">
        <bdi>{row?.dose || "-"}</bdi>
      </div>,
    },
    {
      header: t("mar.fields.route"),
      accessor: "routeName",
      render: (row) => <div className="text-sm leading-5">{row?.routeName || "-"}</div>,
    },
    {
      header: t("mar.fields.frequency"),
      accessor: "frequencyName",
      render: (row) => (
        <div className="flex items-center gap-2 text-sm leading-5">
          {row?.frequencyName || "-"}
          {row?.isPRN && <PrnBadge />}
        </div>
      ),
    },
    {
      header: t("mar.columns.status"),
      accessor: "status",
      render: (row) => <StatusBadge status={row?.status} styleFn={orderStatusStyles} group="orderStatus" />,
    },
    {
      header: t("mar.fields.orderingPhysician"),
      accessor: "orderingPhysicianName",
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-50 text-sm leading-5">
          {row?.orderingPhysicianName || "-"}
        </div>
      ),
    },
    {
      header: t("mar.columns.startEnd"),
      accessor: "startDate",
      render: (row) => (
        <div className="text-sm leading-5">
          <div>
            <bdi>{TimeConvert({ utcDateTime: row?.startDate })}</bdi>
          </div>
          <div className="text-xs text-gray-500">
            {row?.endDate ? (
              <bdi>{TimeConvert({ utcDateTime: row.endDate })}</bdi>
            ) : (
              t("mar.ongoing")
            )}
          </div>
        </div>
      ),
    },
    {
      header: t("mar.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3">
          <button
            title={t("mar.actions.amend")}
            onClick={() => openAmend(row)}
            className="cursor-pointer transition hover:scale-110 text-primary"
          >
            <FiEdit3 className="w-5 h-5" />
          </button>
          {row?.status === "Active" && (
            <button
              title={t("mar.actions.discontinue")}
              onClick={() => openDiscontinue(row)}
              className="cursor-pointer transition hover:scale-110 text-(--primary-red)"
            >
              <FiXCircle className="w-5 h-5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const marColumns = [
    {
      header: t("mar.fields.medicine"),
      accessor: "medicineName",
      sortable: true,
      columnSearchable: true,
      render: (row) => {
        const order = ordersById.get(row.orderId);
        return (
          <div className="max-w-50 text-sm leading-5 font-medium">
            {row?.medicineName || order?.medicineName || "-"}
          </div>
        );
      },
    },
    {
      header: t("mar.fields.dose"),
      accessor: "dose",
      render: (row) => {
        const order = ordersById.get(row.orderId);
        return (
          <div className="text-sm leading-5">
            <bdi>{row?.dose || order?.dose || "-"}</bdi>
          </div>
        );
      },
    },
    {
      header: t("mar.fields.route"),
      accessor: "routeName",
      render: (row) => {
        const order = ordersById.get(row.orderId);
        return (
          <div className="text-sm leading-5">{row?.routeName || order?.routeName || "-"}</div>
        );
      },
    },
    {
      header: t("mar.columns.scheduledTime"),
      accessor: "scheduledDateTime",
      sortable: true,
      render: (row) => {
        const overdue = isOverdueScheduled(row);
        return (
          <div
            className={`flex items-center gap-1.5 text-sm leading-5 ${overdue ? "text-red-600 font-semibold" : ""
              }`}
          >
            {overdue && <FiAlertTriangle className="w-4 h-4 shrink-0" />}
            <bdi>{TimeConvert({ utcDateTime: row?.scheduledDateTime, showTime: true })}</bdi>
          </div>
        );
      },
    },
    {
      header: t("mar.columns.status"),
      accessor: "status",
      render: (row) => (
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={row?.status} styleFn={marStatusStyles} group="doseStatus" />
          {isOverdueScheduled(row) && (
            <span className="inline-block rounded-full border px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-800 border-red-400">
              {t("mar.overdue")}
            </span>
          )}
        </div>
      ),
    },
    {
      header: t("mar.columns.outcomeAction"),
      accessor: "outcome",
      render: (row) => {
        if (row?.status === "Scheduled") {
          return (
            <div className="flex gap-2 items-center">
              <button
                title={t("mar.actions.give")}
                onClick={() => openGive(row)}
                className="cursor-pointer transition hover:scale-110 text-green-600"
              >
                <FiCheck className="w-5 h-5" />
              </button>
              <button
                title={t("mar.actions.hold")}
                onClick={() => openHold(row)}
                className="cursor-pointer transition hover:scale-110 text-amber-600"
              >
                <FiPause className="w-5 h-5" />
              </button>
              <button
                title={t("mar.actions.refuse")}
                onClick={() => openRefuse(row)}
                className="cursor-pointer transition hover:scale-110 text-red-600"
              >
                <FiXCircle className="w-5 h-5" />
              </button>
            </div>
          );
        }

        // Already actioned — show the outcome instead of buttons.
        return (
          <div className="text-xs text-gray-600 leading-5">
            {row?.status === "Given" ? (
              <>
                <div>
                  {t("mar.outcome.dose")} <bdi>{row?.doseGiven || "-"}</bdi>
                </div>
                <div>
                  {t("mar.outcome.by")} {row?.administeredByName || row?.administeredBy || "-"}
                </div>
                {row?.actualDateTime && (
                  <div>
                    <bdi>{TimeConvert({ utcDateTime: row.actualDateTime, showTime: true })}</bdi>
                  </div>
                )}
              </>
            ) : (
              <>
                <div>
                  {t("mar.outcome.reason")} {row?.statusReason || "-"}
                </div>
                <div>
                  {t("mar.outcome.by")} {row?.administeredByName || row?.administeredBy || "-"}
                </div>
                {row?.actualDateTime && (
                  <div>
                    <bdi>{TimeConvert({ utcDateTime: row.actualDateTime, showTime: true })}</bdi>
                  </div>
                )}
              </>
            )}
          </div>
        );
      },
    },
  ];

  if (!admissionId) {
    return (
      <AdmissionSearchPicker
        title={t("mar.pickerTitle")}
        description={t("mar.pickerDescription")}
        onSelect={(admission) =>
          router.replace(`/dashboard/ipdMedications?admissionId=${admission.id}`)
        }
      />
    );
  }

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between flex-wrap">
          <div className="mb-6">
            <h1 className="text-xl md:text-2xl text-primary font-bold">
              {t("mar.title")}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="danger" onClick={() => setAddOrderOpen(true)}>
              <FiPlus className="w-5 h-5" /> {t("mar.addOrder")}
            </Button>
            <Button variant="outline" onClick={() => router.push("/dashboard/ipdMedications")}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("mar.exit")}
            </Button>
          </div>
        </div>

        {admission?.data && <InpatientPatientBanner admission={admission.data} />}

        <h2 className="text-lg font-semibold text-gray-800 mb-2">{t("mar.activeOrders")}</h2>
        <div className="bg-white border border-gray-200 rounded-md grid grid-cols-1 mb-8">
          {ordersLoading ? (
            <TableSkeleton rows={4} columns={8} />
          ) : (
            <DataTable columns={orderColumns} data={orders} cardShow pageName={t("mar.tableNames.orders")} showSearchAndFilter={false} />
          )}
        </div>

        <h2 className="text-lg font-semibold text-gray-800 mb-2">{t("mar.marToday")}</h2>
        <div className="bg-white border border-gray-200 rounded-md grid grid-cols-1">
          {marLoading ? (
            <TableSkeleton rows={4} columns={6} />
          ) : (
            <DataTable columns={marColumns} data={todayMar} cardShow pageName={t("mar.tableNames.scheduledDoses")} showSearchAndFilter={false} />
          )}
        </div>
      </div>

      <AddOrderDialog
        open={addOrderOpen || Boolean(amendTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setAddOrderOpen(false);
            setAmendTarget(null);
          }
        }}
        admissionId={admissionId}
        patientId={admission?.data?.patientId}
        routeOptions={routeOptions}
        frequencyOptions={frequencyOptions}
        amendOf={amendTarget}
      />

      <ReasonDialog
        open={reasonDialog.open}
        onOpenChange={(open) =>
          setReasonDialog((prev) => ({ ...prev, open, ...(open ? {} : { mode: null, target: null }) }))
        }
        title={
          reasonDialog.mode === "discontinue"
            ? t("mar.reasonDialog.discontinueTitle")
            : reasonDialog.mode === "hold"
              ? t("mar.reasonDialog.holdTitle")
              : t("mar.reasonDialog.refuseTitle")
        }
        description={
          reasonDialog.mode === "discontinue"
            ? reasonDialog.target?.medicineName
            : ordersById.get(reasonDialog.target?.orderId)?.medicineName
        }
        confirmLabel={
          reasonDialog.mode === "discontinue"
            ? t("mar.reasonDialog.discontinue")
            : reasonDialog.mode === "hold"
              ? t("mar.reasonDialog.hold")
              : t("mar.reasonDialog.refuse")
        }
        submitting={discontinuing || administering}
        onConfirm={handleReasonConfirm}
      />

      <GiveDoseDialog
        open={giveDialog.open}
        onOpenChange={(open) => setGiveDialog((prev) => ({ ...prev, open }))}
        row={giveDialog.row}
        order={giveDialog.row ? ordersById.get(giveDialog.row.orderId) : null}
        submitting={administering}
        onConfirm={handleGiveConfirm}
      />
    </>
  );
};

export default IpdMedicationsPage;
