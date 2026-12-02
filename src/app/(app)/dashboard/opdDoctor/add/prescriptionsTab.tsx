"use client";

import { useMemo, useState } from "react";
import { useT } from "@/lib/i18n/useT";
import { Printer, ShieldCheck, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import {
  useAddPrescriptionPostBulkMutation,
  useAddPrescriptionPostFirstMutation,
  useGetDosageMasterQuery,
  useGetFrequencyMasterQuery,
  useGetOPDListPrescriptionQuery,
  useGetRouteOfAdministrationMasterQuery,
} from "@/features/api/opdMasterApi";
import Select from "@/components/ui/Select";
import { useMedicineList } from "@/hooks/useAsyncOptions/useMedicineList";
import { useGetDurationMasterQuery } from "@/features/api/opdMasterApi";
import {
  useCheckPrescriptionSafetyMutation,
  useGetPatientAllergiesQuery,
  useGetPrescriptionFavoritesQuery,
} from "@/features/api/opdWorkflowApi";
import { useAuth } from "@/hooks/useAuth";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { openOpdPdf } from "@/utils/opdPdf";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import MedicationReconciliationPanel from "./components/MedicationReconciliationPanel";
import DurationInput, { DispenseInput } from "./components/DurationInput";
import {
  MAX_REFILLS,
  buildQuickPicks,
  formatDuration,
  normalizeType,
  normalizeUnit,
  suggestQuantity,
  timesPerDayFromFrequency,
  validateDuration,
  findQuickPick 
} from "./components/rxDuration";

type Prescription = {
  id: string;
  medicineId: string;
  medicine: string;
  category: string;
  dosage: string;
  frequency: string;
  duration: string; // optional OPD_DurationMaster quick-pick id
  durationType: string; // Fixed | UntilFinished | Ongoing | PRN
  durationValue: string;
  durationUnit: string; // Days | Weeks | Months
  durationHighlight?: boolean; // favourite whose duration could not be mapped
  quantity: string; // dispense quantity (auto-suggested until the doctor types one)
  quantityTouched?: boolean;
  refills: string;
  routeId: string; // route of administration
  instruction: string;
  formularyStatus?: string;
  recommendedDose?: string;
  maximumDose?: string;
  contraindications?: string;
  safetyWarnings?: string;
};

const formularyBadge = (t: any, status?: string) => {
  const value = status || "Formulary";
  if (value === "NonFormulary")
    return {
      label: t("rxTab.formulary.nonFormulary"),
      className: "bg-red-50 text-red-700 border-red-200",
    };
  if (value === "Restricted")
    return {
      label: t("rxTab.formulary.restricted"),
      className: "bg-amber-50 text-amber-700 border-amber-200",
    };
  return {
    label: t("rxTab.formulary.formulary"),
    className: "bg-green-50 text-green-700 border-green-200",
  };
};

const buildPrescriptionNumber = () =>
  `RX-${new Date().getFullYear()}-${Date.now().toString(36).toUpperCase()}`;

const PRESCRIPTION_VALIDITY_DAYS = 30;

const severityRank: Record<string, number> = {
  Contraindicated: 0,
  LifeThreatening: 0,
  Major: 1,
  Severe: 1,
  Moderate: 2,
  Minor: 3,
};

const formatSafetyAlerts = (alerts: any[], t: any) =>
  [...alerts]
    .sort(
      (a, b) =>
        (severityRank[a?.severity] ?? 9) - (severityRank[b?.severity] ?? 9)
    )
    .map((alert) => {
      const medicines = [alert?.medicine1Name, alert?.medicine2Name]
        .filter(Boolean)
        .join(" + ");
      return `<li style="text-align:start;margin-bottom:6px"><b>${
        alert?.severity ?? ""
      } ${
        alert?.alertType ?? ""
      }</b> — ${medicines}<br/><span style="font-size:12px">${
        alert?.description ?? ""
      }${
        alert?.management
          ? `<br/>${t("rxTab.management")}: ${alert.management}`
          : ""
      }</span></li>`;
    })
    .join("");

const getPrescriptionRows = (response: any) => {
  if (!response) return [];

  // If response is an array of prescription objects with nested prescriptionItems
  if (Array.isArray(response)) {
    return response.flatMap((item: any) => item?.prescriptionItems ?? []);
  }

  // If response has data property containing array of prescription objects
  if (Array.isArray(response?.data)) {
    return response.data.flatMap((item: any) => item?.prescriptionItems ?? []);
  }

  // Fallback for direct prescriptionItems array
  if (Array.isArray(response?.prescriptionItems)) {
    return response.prescriptionItems;
  }

  return [];
};

export default function PrescriptionsTab({ opVisitId, patientId }) {
  const t = useT("opd");
  const {
    data: prescriptionSavedList,
    isLoading: prescriptionLoading,
    isError: prescriptionError,
    refetch: refetchPrescriptionList,
  } = useGetOPDListPrescriptionQuery(
    { opVisitId },
    { skip: !opVisitId, refetchOnMountOrArgChange: true }
  );

  const [postPrescriptionFirststaze] = useAddPrescriptionPostFirstMutation();
  const [checkPrescriptionSafety] = useCheckPrescriptionSafetyMutation();

  // Bulk prescription post – one header, all items in one call
  const [postPrescriptionBulk] = useAddPrescriptionPostBulkMutation();

  const { data: routeMaster } =
    useGetRouteOfAdministrationMasterQuery(undefined);

  const routeOptions = useMemo(
    () =>
      (routeMaster?.data ?? []).map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [routeMaster]
  );

  // Async options loader for the medicine Select
  const medicineList = useMedicineList();

  const { data: allergiesResponse } = useGetPatientAllergiesQuery(patientId, {
    skip: !patientId,
  });
  const patientAllergies = useMemo(() => {
    const list =
      allergiesResponse?.data?.allergies ??
      allergiesResponse?.allergies ??
      (Array.isArray(allergiesResponse?.data) ? allergiesResponse.data : []) ??
      [];
    return list
      .map((a: any) => a?.allergen ?? a?.allergenName ?? a?.name)
      .filter(Boolean);
  }, [allergiesResponse]);

  const { data: DosageMasterCreationMaster } =
    useGetDosageMasterQuery(undefined);
  const { data: FrequencyMaster } = useGetFrequencyMasterQuery(undefined);
  const { data: DurationMasterCreationMaster } =
    useGetDurationMasterQuery(undefined);

  const savedRows = useMemo(
    () => getPrescriptionRows(prescriptionSavedList),
    [prescriptionSavedList]
  );

  const tableData = useMemo(() => {
    return savedRows.map((item: any) => {
      return {
        prescriptionId: item?.prescriptionId || "",
        medicine: item?.medicineName || "-",
        dose: item?.dosage || "-",
        freq: item?.frequencyName || item?.frequencyNamee || "-",
        duration:
          formatDuration(
            t,
            {
              durationType: item?.durationType,
              durationValue: item?.durationValue,
              durationUnit: item?.durationUnit,
            },
            item?.durationText || item?.durationName
          ) || "-",
        qty: item?.quantity ? item.quantity : "-",
        refills: item?.refills ?? 0,
        instruction: item?.instructions || "-",
      };
    });
  }, [savedRows, t]);

  const handlePrintPrescription = async (prescriptionId: string) => {
    try {
      await openOpdPdf(`/api/opd/prescription/${prescriptionId}/pdf`);
    } catch (error) {
      handleApiError(error, t("rxTab.pdfFailed"), t("rxTab.pdfFailed"));
    }
  };

  const prescriptionsColumns = useMemo(
    () => [
      {
        header: t("rxTab.cols.medicine"),
        accessor: "medicine",
        sortable: true,
      },
      { header: t("rxTab.cols.dose"), accessor: "dose", sortable: true },
      { header: t("rxTab.cols.freq"), accessor: "freq", sortable: true },
      {
        header: t("rxTab.cols.duration"),
        accessor: "duration",
        sortable: true,
      },
      { header: t("rxDuration.cols.qty"), accessor: "qty", sortable: true },
      {
        header: t("rxDuration.cols.refills"),
        accessor: "refills",
        sortable: true,
      },
      {
        header: t("rxTab.cols.instruction"),
        accessor: "instruction",
        sortable: true,
      },
      {
        header: t("rxTab.cols.print"),
        accessor: "print",
        render: (row: any) =>
          row?.prescriptionId ? (
            <button
              type="button"
              title={t("rxTab.printTooltip")}
              onClick={() => handlePrintPrescription(row.prescriptionId)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-700 transition hover:bg-slate-100 hover:text-[#446986]"
            >
              <Printer className="h-4 w-4" />
            </button>
          ) : null,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t]
  );

  // OPD_DurationMaster entries are offered as quick picks that fill number + unit
  const durationQuickPicks = useMemo(
    () => buildQuickPicks(DurationMasterCreationMaster?.data ?? []),
    [DurationMasterCreationMaster]
  );
  const frequencyPerDayById = useMemo(() => {
    const map: Record<string, number | null> = {};
    (FrequencyMaster?.data ?? []).forEach((item: any) => {
      const id = String(item?.id ?? "");
      if (id) map[id] = timesPerDayFromFrequency(item);
    });
    return map;
  }, [FrequencyMaster]);
  const frequencyOptions = useMemo(
    () =>
      (FrequencyMaster?.data ?? [])
        .map((item) => ({
          label: String(item?.abbreviation ?? item?.name ?? ""),
          value: String(item?.id ?? ""),
        }))
        .filter((item) => item.label && item.value),
    [FrequencyMaster]
  );
  const dosageOptions = useMemo(
    () =>
      (DosageMasterCreationMaster?.data ?? [])
        .filter((item) => item.isActive === true)
        .map((item) => {
          const dosageName = String(item?.name ?? item?.dosageName ?? "");
          return {
            label: dosageName,
            value: dosageName,
          };
        })
        .filter((item) => item.label && item.value),
    [DosageMasterCreationMaster]
  );

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [showDurationErrors, setShowDurationErrors] = useState(false);
  const [checkedMedicines, setCheckedMedicines] = useState<Set<string>>(
    new Set()
  );

  // Prescription favourites (most-prescribed medicines) for the logged-in doctor
  const { user: authUser } = useAuth();
  const doctorUserId =
    authUser?.userData?.user?.id || authUser?.userData?.user?.userId;
  const { data: favoritesResponse } = useGetPrescriptionFavoritesQuery(
    doctorUserId,
    { skip: !doctorUserId }
  );
  const favoriteMedicines =
    favoritesResponse?.data?.favoriteMedicines ??
    favoritesResponse?.favoriteMedicines ??
    [];

  // Favourites store frequency/duration as display text (not master IDs) —
  // resolve back to the select option value by matching name or abbreviation.
  const frequencyValueByLabel = useMemo(() => {
    const map: Record<string, string> = {};
    (FrequencyMaster?.data ?? []).forEach((item: any) => {
      const id = String(item?.id ?? "");
      if (!id) return;
      if (item?.name) map[String(item.name).toLowerCase()] = id;
      if (item?.abbreviation) map[String(item.abbreviation).toLowerCase()] = id;
    });
    return map;
  }, [FrequencyMaster]);
  // Legacy favourites only carry the master's display text: match it to a quick pick by name.
  const quickPickByLabel = useMemo(() => {
    const map: Record<string, (typeof durationQuickPicks)[number]> = {};
    durationQuickPicks.forEach((pick) => {
      map[pick.label.toLowerCase()] = pick;
    });
    return map;
  }, [durationQuickPicks]);

  // Auto-suggest the dispense quantity (frequency/day x dose units x days) until the doctor types one.
  const withSuggestedQuantity = (item: Prescription): Prescription => {
    if (item.quantityTouched) return item;
    const suggestion = suggestQuantity(
      item,
      item.dosage,
      frequencyPerDayById[item.frequency]
    );
    return { ...item, quantity: suggestion ? String(suggestion.quantity) : "" };
  };
  const quantityHint = (item: Prescription) => {
    const suggestion = suggestQuantity(
      item,
      item.dosage,
      frequencyPerDayById[item.frequency]
    );
    return suggestion
      ? t("rxDuration.quantityAuto", {
          perDay: suggestion.perDay,
          dose: suggestion.dose,
          days: suggestion.days,
        })
      : undefined;
  };

  const handleAddFavorite = (favorite: any) => {
    const medicineId = String(favorite?.medicineId ?? "");
    // Structured duration of the favourite; legacy favourites fall back to a quick-pick match,
    // otherwise the duration stays empty and is highlighted (no silent default).
    const favType = normalizeType(favorite?.defaultDurationType);
    const favValue = Number(favorite?.defaultDurationValue);
    const legacyPick =
      quickPickByLabel[String(favorite?.defaultDuration ?? "").toLowerCase()];
    const favoriteDuration =
      favType && favType !== "Fixed"
        ? {
            duration: "",
            durationType: favType,
            durationValue: "",
            durationUnit: "Days",
          }
        : favType === "Fixed" && favValue > 0
        ? {
            duration: "",
            durationType: "Fixed",
            durationValue: String(favValue),
            durationUnit:
              normalizeUnit(favorite?.defaultDurationUnit) || "Days",
          }
        : legacyPick
        ? {
            duration: legacyPick.id,
            durationType: "Fixed",
            durationValue: String(legacyPick.value),
            durationUnit: legacyPick.unit,
          }
        : {
            duration: "",
            durationType: "Fixed",
            durationValue: "",
            durationUnit: "Days",
            durationHighlight: true,
          };
    const item: Prescription = {
      id: medicineId,
      medicineId,
      medicine: favorite?.medicineName || "-",
      category: "-",
      dosage: favorite?.defaultDosage || dosageOptions[0]?.value || "",
      frequency:
        frequencyValueByLabel[
          String(favorite?.defaultFrequency ?? "").toLowerCase()
        ] ||
        frequencyOptions[0]?.value ||
        "",
      ...favoriteDuration,
      quantity: "",
      refills: "0",
      routeId: "",
      instruction: favorite?.defaultInstructions || "",
    };
    const itemWithQuantity = withSuggestedQuantity(item);
    setPrescriptions((prev) => {
      const exists = prev.some((p) => p.medicineId === medicineId);
      return exists
        ? prev.map((p) => (p.medicineId === medicineId ? itemWithQuantity : p))
        : [...prev, itemWithQuantity];
    });
    setCheckedMedicines((prev) => new Set(prev).add(medicineId));
  };

  // Handle selection from the async medicine Select
  const handleMedicineSelect = (_value: any, raw: any) => {
    if (!raw) return;
    const medicineId = String(raw?.id ?? "");
    if (!medicineId) return;

    const newItem: Prescription = {
      id: medicineId,
      medicineId,
      medicine: raw?.name || raw?.medicineName || raw?.drugName || "-",
      category: raw?.category || raw?.categoryName || "-",
      dosage: dosageOptions[0]?.value || "",
      frequency: frequencyOptions[0]?.value || "",
      duration: "",
      durationType: "Fixed",
      durationValue: "",
      durationUnit: "Days",
      quantity: "",
      refills: "0",
      routeId: "",
      instruction: "",
      formularyStatus: raw?.formularyStatus,
      recommendedDose: raw?.recommendedDose,
      maximumDose: raw?.maximumDose,
      contraindications: raw?.contraindications,
      safetyWarnings: raw?.safetyWarnings,
    };

    const itemWithQuantity = withSuggestedQuantity(newItem);
    setPrescriptions((prev) => {
      const exists = prev.some((p) => p.medicineId === medicineId);
      return exists ? prev : [...prev, itemWithQuantity];
    });
    setCheckedMedicines((prev) => new Set(prev).add(medicineId));
  };



  const patchPrescription = (id: string, patch: Partial<Prescription>) => {
    const apply = (item: Prescription) =>
      withSuggestedQuantity({ ...item, ...patch });

    setPrescriptions((prev) =>
      prev.map((item) => (item.id === id ? apply(item) : item))
    );
  };

  const updatePrescription = (
    id: string,
    key: keyof Omit<
      Prescription,
      "id" | "medicineId" | "medicine" | "category"
    >,
    value: string
  ) => patchPrescription(id, { [key]: value } as Partial<Prescription>);

  const updateDuration = (id: string, patch: Partial<Prescription>) =>
    patchPrescription(id, { ...patch, durationHighlight: false });

  const updateRefills = (id: string, value: string) => {
    if (value === "") return updatePrescription(id, "refills", "");
    const n = Math.min(MAX_REFILLS, Math.max(0, Math.trunc(Number(value))));
    updatePrescription(id, "refills", Number.isFinite(n) ? String(n) : "0");
  };

  const removePrescription = (id: string) => {
    setPrescriptions((prev) => prev.filter((item) => item.id !== id));
    setCheckedMedicines((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const toggleMedicineCheckbox = (medicineId: string) => {
    const newChecked = new Set(checkedMedicines);
    if (newChecked.has(medicineId)) {
      newChecked.delete(medicineId);
    } else {
      newChecked.add(medicineId);
    }
    setCheckedMedicines(newChecked);
  };

  const handleSavePrescription = async () => {
    // Filter only checked medicines
    const checkedPrescriptions = prescriptions.filter((item) =>
      checkedMedicines.has(item.id)
    );

    if (checkedPrescriptions.length === 0) {
      handleApiError(t("rxTab.selectAtLeastOne"));
      return;
    }

    // Duration is mandatory for every selected medicine (Fixed needs a number + unit).
    if (checkedPrescriptions.some((item) => validateDuration(item))) {
      setShowDurationErrors(true);
      handleApiError(t("rxDuration.requiredToast"));
      return;
    }

    // Drug-safety gate: allergy + drug-drug interaction check before anything is saved.
    if (patientId && opVisitId) {
      let safety: any = null;
      try {
        const safetyResponse = await checkPrescriptionSafety({
          patientId,
          opVisitId,
          medicineIds: checkedPrescriptions.map((item) => item.medicineId),
        }).unwrap();
        safety = safetyResponse?.data ?? safetyResponse;
      } catch (error) {
        const { isConfirmed } = await Swal.fire({
          icon: "warning",
          title: t("rxTab.safetyUnavailableTitle"),
          text: t("rxTab.safetyUnavailableText"),
          showCancelButton: true,
          confirmButtonText: t("rxTab.saveAnyway"),
          cancelButtonText: t("common.cancel"),
          confirmButtonColor: "#b3382c",
        });
        if (!isConfirmed) return;
      }

      if (safety && !safety.isSafe) {
        const alertListHtml = `<ul style="padding-left:18px">${formatSafetyAlerts(
          safety.alerts ?? [],
          t
        )}</ul>`;
        if (safety.hasBlockingAlerts) {
          await Swal.fire({
            icon: "error",
            title: t("rxTab.blockedTitle"),
            html: `${t("rxTab.blockedText")}<br/><br/>${alertListHtml}`,
            confirmButtonColor: "#b3382c",
          });
          return;
        }
        const { isConfirmed } = await Swal.fire({
          icon: "warning",
          title: t("rxTab.alertsTitle"),
          html: `${alertListHtml}<br/>${t("rxTab.alertsProceedText")}`,
          showCancelButton: true,
          confirmButtonText: t("rxTab.proceed"),
          cancelButtonText: t("common.cancel"),
          confirmButtonColor: "#b3382c",
        });
        if (!isConfirmed) return;
      }
    }

    try {
      const prescriptionDate = new Date();
      const validUntil = new Date(prescriptionDate);
      validUntil.setDate(validUntil.getDate() + PRESCRIPTION_VALIDITY_DAYS);

      // Step 1: Create ONE prescription header for all selected medicines
      const firstPayload = buildCreatePayload({
        opVisitId,
        prescriptionNumber: buildPrescriptionNumber(),
        prescriptionDate: prescriptionDate.toISOString(),
        validUntil: validUntil.toISOString(),
      });

      const firstResponse = await postPrescriptionFirststaze(
        firstPayload
      ).unwrap();

      const prescriptionId = firstResponse?.data?.id;

      // Step 2: Post all selected items in a single bulk call
      const bulkPayload = buildCreatePayload({
        prescriptionId,
        items: checkedPrescriptions.map((selectedPrescription) => ({
          medicineId: selectedPrescription.medicineId,
          dosage: selectedPrescription.dosage,
          frequency: selectedPrescription.frequency,
          // optional quick-pick link (only while the number/unit still match it)
          duration:
            selectedPrescription.durationType === "Fixed"
              ? selectedPrescription.duration || null
              : null,
          durationType: selectedPrescription.durationType || "Fixed",
          durationValue:
            selectedPrescription.durationType === "Fixed"
              ? Number(selectedPrescription.durationValue)
              : null,
          durationUnit:
            selectedPrescription.durationType === "Fixed"
              ? selectedPrescription.durationUnit || "Days"
              : null,
          refills: Math.min(
            MAX_REFILLS,
            Math.max(0, Math.trunc(Number(selectedPrescription.refills) || 0))
          ),
          routeId: selectedPrescription.routeId || null,
          instructions: selectedPrescription.instruction,
          quantity: Math.max(
            0,
            Math.trunc(Number(selectedPrescription.quantity) || 0)
          ),
          unitPrice: 0,
        })),
      });

      await postPrescriptionBulk(bulkPayload).unwrap();

      if (opVisitId) {
        await refetchPrescriptionList();
      }
      setPrescriptions([]);
      setCheckedMedicines(new Set());
      setShowDurationErrors(false);
      handleApiSuccess(t("rxTab.saved"));
    } catch (error) {
      console.error("Error saving prescription:", error);
      handleApiError(error, t("rxTab.saveFailed"), t("rxTab.saveFailed"));
    }
  };
  return (
    <div className="w-full p-4">
      <div className="space-y-4">
        <MedicationReconciliationPanel
          patientId={patientId}
          opVisitId={opVisitId}
        />

        {patientAllergies.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3 py-3 text-xs font-semibold text-black">
            <ShieldCheck className="h-4 w-4 shrink-0 text-black" />
            <span>
              {t("rxTab.allergiesBanner", {
                allergies: patientAllergies.join(t("rxTab.listSeparator")),
              })}
            </span>
          </div>
        )}

        {favoriteMedicines.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
              {t("rxTab.favourites")}
            </span>
            {favoriteMedicines.slice(0, 8).map((favorite: any) => (
              <button
                key={favorite.medicineId}
                type="button"
                onClick={() => handleAddFavorite(favorite)}
                title={`${favorite.defaultDosage || ""} ${
                  favorite.defaultFrequency || ""
                } ${favorite.defaultDuration || ""}`.trim()}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-[#446986] hover:bg-[#edf3f7] hover:text-[#446986]"
              >
                {favorite.medicineName}
              </button>
            ))}
          </div>
        )}

        {/* Async medicine Select – replaces the old plain-text search input */}
        <Select
          loadOptions={medicineList}
          getOptionLabel={(option) =>
            option?.name || option?.medicineName || option?.drugName || ""
          }
          getOptionValue={(option) => option?.id}
          value=""
          onChange={(_value, raw) => handleMedicineSelect(_value, raw)}
          placeholder={t("rxTab.searchPlaceholder")}
          searchPlaceholder={t("rxTab.searchPlaceholder")}
        />

        {prescriptions.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            {/* Header row – includes Route column */}
            <div className="grid grid-cols-[40px_minmax(200px,1.4fr)_160px_130px_230px_120px_120px_minmax(200px,1.4fr)_42px] bg-slate-50 px-3 py-3 text-xs font-bold uppercase tracking-wide text-slate-600">
              <div className="flex items-center justify-center">
                <input
                  type="checkbox"
                  disabled
                  className="cursor-not-allowed"
                />
              </div>
              <div>{t("rxTab.cols.medicine")}</div>
              <div>{t("rxTab.cols.dose")}</div>
              <div>{t("rxTab.cols.freq")}</div>
              <div>{t("rxTab.cols.duration")}</div>
              <div>{t("rxDuration.dispense")}</div>
              <div>Route</div>
              <div>{t("rxTab.cols.instruction")}</div>
              <div />
            </div>

            {prescriptions.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[40px_minmax(200px,1.4fr)_160px_130px_230px_120px_120px_minmax(200px,1.4fr)_42px] min-h-[54px] items-center gap-0 border-t border-slate-100 px-3 py-3"
              >
                <div className="flex items-center justify-center">
                  <input
                    type="checkbox"
                    checked={checkedMedicines.has(item.id)}
                    onChange={() => toggleMedicineCheckbox(item.id)}
                    className="h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-600 focus:ring-2"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-bold text-slate-950">
                      {item.medicine}
                    </span>
                    <span
                      title={
                        [
                          item.contraindications
                            ? `${t("rxTab.contraindications")}: ${
                                item.contraindications
                              }`
                            : null,
                          item.safetyWarnings
                            ? `${t("rxTab.warnings")}: ${item.safetyWarnings}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join("\n") || undefined
                      }
                      className={`inline-block shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        formularyBadge(t, item.formularyStatus).className
                      }`}
                    >
                      {formularyBadge(t, item.formularyStatus).label}
                    </span>
                  </div>
                  {(item.recommendedDose || item.maximumDose) && (
                    <div className="mt-0.5 truncate text-[11px] text-slate-500">
                      {item.recommendedDose && (
                        <>
                          {t("rxTab.recommended")}{" "}
                          <bdi>{item.recommendedDose}</bdi>
                        </>
                      )}
                      {item.recommendedDose && item.maximumDose && " · "}
                      {item.maximumDose && (
                        <>
                          {t("rxTab.maximum")} <bdi>{item.maximumDose}</bdi>
                        </>
                      )}
                    </div>
                  )}
                </div>
                {/* Dosage */}
                <div>
                  <select
                    value={item.dosage}
                    onChange={(event) =>
                      updatePrescription(item.id, "dosage", event.target.value)
                    }
                    className="h-7 w-full rounded border border-slate-200 bg-slate-50 px-2 text-xs text-slate-900 outline-none focus:border-slate-300 focus:bg-white"
                  >
                    {item.dosage &&
                      !dosageOptions.some(
                        (option) => option.value === item.dosage
                      ) && <option value={item.dosage}>{item.dosage}</option>}
                    {dosageOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Frequency */}
                <div>
                  <select
                    value={item.frequency}
                    onChange={(event) =>
                      updatePrescription(
                        item.id,
                        "frequency",
                        event.target.value
                      )
                    }
                    className="h-7 w-full rounded border border-slate-200 bg-slate-50 px-2 text-xs text-slate-900 outline-none focus:border-slate-300 focus:bg-white"
                  >
                    {item.frequency &&
                      !frequencyOptions.some(
                        (option) => option.value === item.frequency
                      ) && (
                        <option value={item.frequency}>{item.frequency}</option>
                      )}
                    {frequencyOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Duration */}
                <div className="pe-2">
                  <DurationInput
                    value={item}
                    quickPicks={durationQuickPicks}
                    onChange={(patch) => updateDuration(item.id, patch)}
                    error={
                      showDurationErrors && checkedMedicines.has(item.id)
                        ? validateDuration(item)
                        : null
                    }
                    highlight={item.durationHighlight}
                  />
                </div>

                {/* Dispense / Refills */}
                <div className="pe-2">
                  <DispenseInput
                    quantity={item.quantity ?? ""}
                    refills={item.refills ?? "0"}
                    isAuto={!item.quantityTouched && Boolean(item.quantity)}
                    autoTitle={quantityHint(item)}
                    onQuantityChange={(value) =>
                      patchPrescription(item.id, {
                        quantity: value,
                        quantityTouched: value !== "",
                      })
                    }
                    onRefillsChange={(value) => updateRefills(item.id, value)}
                  />
                </div>

                {/* Route of Administration */}
                <div>
                  <select
                    value={item.routeId}
                    onChange={(event) =>
                      updatePrescription(item.id, "routeId", event.target.value)
                    }
                    className="h-7 w-full rounded border border-slate-200 bg-slate-50 px-2 text-xs text-slate-900 outline-none focus:border-slate-300 focus:bg-white"
                  >
                    <option value="">— Route —</option>
                    {routeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Instructions */}
                <div>
                  <input
                    value={item.instruction}
                    onChange={(event) =>
                      updatePrescription(
                        item.id,
                        "instruction",
                        event.target.value
                      )
                    }
                    placeholder={t("rxTab.instructionsPlaceholder")}
                    className="h-7 w-full max-w-[296px] rounded border border-slate-200 bg-slate-50 px-2 text-xs text-slate-900 outline-none focus:border-slate-300 focus:bg-white"
                  />
                </div>

                {/* Remove */}
                <button
                  type="button"
                  title={t("rxTab.removeTooltip")}
                  onClick={() => removePrescription(item.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-slate-700 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 mt-10">
        <Button
          type="button"
          variant="outline"
          // onClick={() => router.push("/dashboard/reactionType")}
        >
          {t("common.cancel")}
        </Button>
        <Button
          type="button"
          variant="danger"
          onClick={handleSavePrescription}
          // disabled={isSavingDiagnosis}
        >
          {t("rxTab.savePrescription")}
        </Button>
      </div>

      <div className="mt-2 pt-2 border-t border-gray-100">
        <DataTable
          columns={prescriptionsColumns}
          data={tableData}
          height="22rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </div>
    </div>
  );
}
