"use client";

import React, { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import PatientNameDisplay from "@/components/reuseableComponents/PatientNameDisplay";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { useGetMedicineMasterQuery } from "@/features/api/medicineApi";
import {
  useAddPrescriptionPostFirstMutation,
  useAddPrescriptionPostSecondMutation,
  useGetDosageMasterQuery,
  useGetFrequencyMasterQuery,
  useGetDurationMasterQuery,
} from "@/features/api/opdMasterApi";
import { useCheckPrescriptionSafetyMutation } from "@/features/api/opdWorkflowApi";
import { useGetEDPrescriptionsByVisitQuery } from "@/features/api/edApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const buildPrescriptionNumber = () =>
  `RX-${new Date().getFullYear()}-${Date.now().toString(36).toUpperCase()}`;

const PRESCRIPTION_VALIDITY_DAYS = 7; // ED scripts are short-course by default, unlike OPD's 30-day default

const formularyBadge = (status) => {
  if (status === "NonFormulary") return "bg-red-50 text-red-700 border-red-200";
  if (status === "Restricted") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-green-50 text-green-700 border-green-200";
};

const severityRank = { Contraindicated: 0, LifeThreatening: 0, Major: 1, Severe: 1, Moderate: 2, Minor: 3 };

const sortAlertsBySeverity = (alerts) =>
  [...alerts].sort((a, b) => (severityRank[a?.severity] ?? 9) - (severityRank[b?.severity] ?? 9));

// Renders the safety-check confirmation in-panel rather than via SweetAlert2:
// SweetAlert2 appends to document.body as a sibling of this Radix Dialog, and
// Radix sets body{pointer-events:none} while its own modal is open — Swal's
// buttons inherit that and become unclickable. Keeping the confirmation as
// real DOM inside this already-interactive DialogContent avoids the clash.
const SafetyAlertBanner = ({ prompt, onResolve }) => {
  const t = useT("ed");
  if (!prompt) return null;

  if (prompt.mode === "unavailable") {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-3">
        <p className="text-sm font-semibold text-amber-800">{t("edMeds.safety.unavailableTitle")}</p>
        <p className="text-xs text-amber-700">{t("edMeds.safety.unavailableText")}</p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onResolve(false)}>
            {t("common.cancel")}
          </Button>
          <Button type="button" variant="danger" onClick={() => onResolve(true)}>
            {t("edMeds.safety.saveAnyway")}
          </Button>
        </div>
      </div>
    );
  }

  const alerts = sortAlertsBySeverity(prompt.alerts ?? []);
  return (
    <div className={`rounded-lg border p-4 space-y-3 ${prompt.hasBlockingAlerts ? "border-red-300 bg-red-50" : "border-amber-300 bg-amber-50"}`}>
      <p className={`text-sm font-semibold ${prompt.hasBlockingAlerts ? "text-red-800" : "text-amber-800"}`}>
        {prompt.hasBlockingAlerts ? t("edMeds.safety.blockedTitle") : t("edMeds.safety.alertsTitle")}
      </p>
      <ul className="space-y-1.5">
        {alerts.map((alert, i) => {
          const medicines = [alert?.medicine1Name, alert?.medicine2Name].filter(Boolean).join(" + ");
          return (
            <li key={i} className="text-xs text-gray-700">
              <span className="font-semibold">
                {t("edMeds.safety.alertLine", {
                  severity: t(`edMeds.safety.severity.${keySlug(alert?.severity)}`, { defaultValue: alert?.severity }),
                  type: t(`edMeds.safety.alertType.${keySlug(alert?.alertType)}`, { defaultValue: alert?.alertType }),
                })}
              </span>{" "}
              — {medicines}
              <br />
              {alert?.description}
              {alert?.management && <span className="block text-gray-500">{t("edMeds.safety.management", { text: alert.management })}</span>}
            </li>
          );
        })}
      </ul>
      <div className="flex justify-end gap-2">
        {prompt.hasBlockingAlerts ? (
          <Button type="button" variant="outline" onClick={() => onResolve(false)}>
            {t("edMeds.safety.ok")}
          </Button>
        ) : (
          <>
            <Button type="button" variant="outline" onClick={() => onResolve(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="button" variant="danger" onClick={() => onResolve(true)}>
              {t("edMeds.safety.proceed")}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

const MedicationsPanel = ({ open, onOpenChange, visit }) => {
  const t = useT("ed");
  const currentUser = getCurrentUser();
  const edVisitId = visit?.id;

  const { data: prescriptionsResp, refetch: refetchPrescriptions } = useGetEDPrescriptionsByVisitQuery(
    edVisitId,
    { skip: !edVisitId || !open, refetchOnMountOrArgChange: true }
  );
  const prescriptions = prescriptionsResp?.data ?? [];
  const orderedRows = prescriptions.flatMap((p) => p?.prescriptionItems ?? []);

  const { data: medicineData } = useGetMedicineMasterQuery({ pageSize: 1000 });
  const medicines = medicineData?.data ?? [];

  const { data: frequencyData } = useGetFrequencyMasterQuery({ pageSize: 200 });
  const frequencies = frequencyData?.data ?? [];

  const { data: durationData } = useGetDurationMasterQuery({ pageSize: 200 });
  const durations = durationData?.data ?? [];

  const [postFirst] = useAddPrescriptionPostFirstMutation();
  const [postSecond] = useAddPrescriptionPostSecondMutation();
  const [checkSafety] = useCheckPrescriptionSafetyMutation();

  const [selected, setSelected] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [safetyPrompt, setSafetyPrompt] = useState(null);

  const askConfirmation = (prompt) =>
    new Promise((resolve) => {
      setSafetyPrompt({ ...prompt, resolve });
    });

  const resolveSafetyPrompt = (result) => {
    safetyPrompt?.resolve?.(result);
    setSafetyPrompt(null);
  };

  const suggestions = useMemo(() => {
    if (!searchValue.trim()) return [];
    const lower = searchValue.trim().toLowerCase();
    return medicines
      .filter((m) => (m.code && m.code.toLowerCase().includes(lower)) || (m.name && m.name.toLowerCase().includes(lower)))
      .slice(0, 25);
  }, [medicines, searchValue]);

  const addMedicine = (m) => {
    if (!selected.some((x) => x.id === m.id)) {
      setSelected((prev) => [
        ...prev,
        {
          id: m.id,
          name: m.name || "",
          strength: m.strength || "",
          formularyStatus: m.formularyStatus,
          dosage: "",
          frequency: frequencies[0]?.id || "",
          duration: durations[0]?.id || "",
          instructions: "",
        },
      ]);
    }
    setSearchValue("");
    setShowSuggestions(false);
  };

  const removeMedicine = (id) => setSelected((prev) => prev.filter((x) => x.id !== id));

  const updateField = (id, field, value) =>
    setSelected((prev) => prev.map((x) => (x.id === id ? { ...x, [field]: value } : x)));

  const handleSave = async () => {
    if (selected.length === 0) return;
    setSaving(true);
    try {
      if (visit?.patientId) {
        let safety = null;
        try {
          const res = await checkSafety({ patientId: visit.patientId, medicineIds: selected.map((s) => s.id) }).unwrap();
          safety = res?.data ?? res;
        } catch {
          const proceedAnyway = await askConfirmation({ mode: "unavailable" });
          if (!proceedAnyway) {
            setSaving(false);
            return;
          }
        }

        if (safety && !safety.isSafe) {
          if (safety.hasBlockingAlerts) {
            await askConfirmation({ mode: "alerts", alerts: safety.alerts, hasBlockingAlerts: true });
            setSaving(false);
            return;
          }
          const proceed = await askConfirmation({ mode: "alerts", alerts: safety.alerts, hasBlockingAlerts: false });
          if (!proceed) {
            setSaving(false);
            return;
          }
        }
      }

      const prescriptionDate = new Date();
      const validUntil = new Date(prescriptionDate);
      validUntil.setDate(validUntil.getDate() + PRESCRIPTION_VALIDITY_DAYS);

      for (const item of selected) {
        const firstPayload = buildCreatePayload({
          edVisitId,
          prescriptionNumber: buildPrescriptionNumber(),
          prescriptionDate: prescriptionDate.toISOString(),
          validUntil: validUntil.toISOString(),
        });
        const firstResponse = await postFirst(firstPayload).unwrap();
        const prescriptionId = firstResponse?.data?.id;

        const secondPayload = buildCreatePayload({
          prescriptionId,
          medicineId: item.id,
          frequency: item.frequency,
          duration: item.duration,
          dosage: item.dosage,
          instructions: item.instructions,
          quantity: 0,
          unitPrice: 0,
        });
        await postSecond(secondPayload).unwrap();
      }

      setSelected([]);
      await refetchPrescriptions();
      handleApiSuccess(t("edMeds.toast.saved"));
    } catch (error) {
      handleApiError(error?.data || error, t("edMeds.toast.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { header: t("edMeds.columns.medicine"), accessor: "medicineName" },
    { header: t("edMeds.columns.dosage"), accessor: "dosage" },
    { header: t("edMeds.columns.frequency"), accessor: "frequencyName" },
    { header: t("edMeds.columns.duration"), accessor: "durationName" },
    { header: t("edMeds.columns.instructions"), accessor: "instructions", render: (row) => <span className="text-xs">{row.instructions || "-"}</span> },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edMeds.title")}</DialogTitle>
          {visit?.patientName && (
            <PatientNameDisplay
              dark
              className="mt-1"
              nameClassName="text-sm text-white/80"
              name={
                <>
                  {visit.patientName} {visit.patientMRN ? <bdi>({visit.patientMRN})</bdi> : ""}
                </>
              }
              nameArabic={visit.patientNameArabic}
            />
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          <SafetyAlertBanner prompt={safetyPrompt} onResolve={resolveSafetyPrompt} />

          <div className="relative">
            <input
              type="text"
              placeholder={t("edMeds.searchPlaceholder")}
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                setShowSuggestions(true);
              }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              onFocus={() => searchValue && setShowSuggestions(true)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:ring-primary focus:ring-1 text-sm"
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full start-0 end-0 mt-1 max-h-56 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                {suggestions.map((m) => (
                  <div key={m.id} onMouseDown={() => addMedicine(m)} className="flex items-center justify-between gap-3 px-3.5 py-2 cursor-pointer hover:bg-gray-50">
                    <div>
                      <span className="text-sm text-gray-700">{m.name}</span>
                      {m.strength && <bdi className="text-xs text-gray-400 ms-1.5">{m.strength}</bdi>}
                    </div>
                    <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 border ${formularyBadge(m.formularyStatus)}`}>
                      {t(`edMeds.formulary.${keySlug(m.formularyStatus || "Formulary")}`, { defaultValue: m.formularyStatus || "Formulary" })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selected.length > 0 && (
            <div className="space-y-2">
              {selected.map((item) => (
                <div key={item.id} className="border border-gray-200 rounded-lg px-3.5 py-2.5 bg-white space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-800 flex-1 font-medium">
                      {item.name} {item.strength && <bdi className="text-xs text-gray-400">{item.strength}</bdi>}
                    </span>
                    <button type="button" onClick={() => removeMedicine(item.id)} className="text-gray-400 hover:text-red-500 text-xs">
                      {t("common.remove")}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <input
                      value={item.dosage}
                      onChange={(e) => updateField(item.id, "dosage", e.target.value)}
                      placeholder={t("edMeds.dosagePlaceholder")}
                      className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 outline-none"
                    />
                    <select
                      value={item.frequency}
                      onChange={(e) => updateField(item.id, "frequency", e.target.value)}
                      className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 outline-none"
                    >
                      {frequencies.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={item.duration}
                      onChange={(e) => updateField(item.id, "duration", e.target.value)}
                      className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 outline-none"
                    >
                      {durations.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                    <input
                      value={item.instructions}
                      onChange={(e) => updateField(item.id, "instructions", e.target.value)}
                      placeholder={t("edMeds.instructionsPlaceholder")}
                      className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 outline-none"
                    />
                  </div>
                </div>
              ))}
              <div className="flex justify-end">
                <Button type="button" variant="danger" onClick={handleSave} disabled={saving}>
                  {saving ? t("common.saving") : t("edMeds.orderButton")}
                </Button>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">{t("edMeds.orderedSoFar")}</p>
            {orderedRows.length > 0 ? (
              <DataTable columns={columns} data={orderedRows} height="auto" cardShow="true" showSearchAndFilter={false} showGlobalSearch={false} />
            ) : (
              <p className="text-sm text-gray-400">{t("edMeds.noneOrdered")}</p>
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

export default MedicationsPanel;
