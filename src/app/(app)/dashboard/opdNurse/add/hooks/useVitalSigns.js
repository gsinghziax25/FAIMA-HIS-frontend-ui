// "use client";
// import { useMemo, useState, useEffect } from "react";
// import { useForm, useFieldArray, useWatch } from "react-hook-form";
// import Swal from "sweetalert2";
// import { useT } from "@/lib/i18n/useT";
// import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

// import {
//     useGetRequiredVitalsQuery,
//     useLazyGetVitalTypeMasterListQuery,
// } from "@/features/api/vitalApi";
// import {
//     useRecordVitalsMutation,
//     useAcknowledgeVitalAlertMutation,
//     useGetVitalSessionByOPVisitIdQuery,
// } from "@/features/api/opdWorkflowApi";
// import { formatDate } from "@/utils/helpers";

// // ─────────────────────────────────────────────────────────────────────────────
// // Helpers
// // ─────────────────────────────────────────────────────────────────────────────

// const showAlert = (icon, text) =>
//     Swal.fire({ icon, text, confirmButtonColor: "#446986" });

// // ─────────────────────────────────────────────────────────────────────────────
// // Hook
// // ─────────────────────────────────────────────────────────────────────────────

// export default function useVitalSigns({
//     opVisitId,
//     patientId,
//     userId,
//     tenantId,
//     entityId,
// }) {
//     const t = useT("opd");
//     const { lang } = useLocaleFormat();

//     // ── Alert / Banner State ───────────────────────────────────────────────────
//     const [criticalAlerts, setCriticalAlerts] = useState([]);
//     const [showCriticalModal, setShowCriticalModal] = useState(false);
//     const [abnormalBanner, setAbnormalBanner] = useState(null);

//     // ── Queries ───────────────────────────────────────────────────────────────
//     const {
//         data: mandatoryVitals,
//         isLoading: isMandatoryVitalsLoading,
//     } = useGetRequiredVitalsQuery();

//     const { data: vitalSession } = useGetVitalSessionByOPVisitIdQuery(
//         opVisitId,
//         { skip: !opVisitId }
//     );

//     // BMI is auto-calculated from the mandatory Height/Weight fields and
//     // silently included with the recorded vitals — the nurse never has to
//     // compute or manually pick it from the additional-vitals list.
//     const [fetchBmiType, { data: bmiTypeResponse }] =
//         useLazyGetVitalTypeMasterListQuery();
//     useEffect(() => {
//         fetchBmiType({ search: "Body Mass Index", pageSize: 5, isRequired: false });
//     }, [fetchBmiType]);
//     const bmiVitalType = useMemo(() => {
//         const list = bmiTypeResponse?.data ?? bmiTypeResponse ?? [];
//         const arr = Array.isArray(list) ? list : [];
//         return arr.find((v) => v.name === "Body Mass Index") ?? null;
//     }, [bmiTypeResponse]);

//     // ── Mutations ─────────────────────────────────────────────────────────────
//     const [recordVitals, { isLoading: savingVitals }] = useRecordVitalsMutation();
//     const [acknowledgeAlert] = useAcknowledgeVitalAlertMutation();

//     // ── Build defaultValues from mandatory vitals ──────────────────────────────
//     const mandatoryDefaultValues = useMemo(() => {
//         const mandatory = {};
//         (mandatoryVitals?.vitals ?? []).forEach((v) => {
//             mandatory[v.id] = "";
//         });
//         return mandatory;
//     }, [mandatoryVitals]);

//     // ── React Hook Form Setup ─────────────────────────────────────────────────
//     const methods = useForm({
//         defaultValues: {
//             mandatory: mandatoryDefaultValues,
//             additionalVitals: [],
//         },
//         mode: "onSubmit",
//     });

//     const {
//         control,
//         handleSubmit,
//         watch,
//         reset,
//         setValue,
//         formState: { errors },
//     } = methods;

//     // ── Reset form when mandatory vitals API loads ─────────────────────────────
//     useEffect(() => {
//         if (!mandatoryVitals?.vitals?.length) return;
//         reset({
//             mandatory: mandatoryDefaultValues,
//             additionalVitals: [],
//         });
//     }, [mandatoryVitals, mandatoryDefaultValues, reset]);

//     // ── Field Array for Additional Vitals ─────────────────────────────────────
//     const { fields, append, remove } = useFieldArray({
//         control,
//         name: "additionalVitals",
//     });

//     // ── Derived: IDs already occupied (mandatory + selected additional) ────────
//     const mandatoryVitalIds = useMemo(
//         () => new Set((mandatoryVitals?.vitals ?? []).map((v) => v.id)),
//         [mandatoryVitals]
//     );

//     // useWatch creates a real reactive subscription — re-renders on every field change
//     const watchedAdditional = useWatch({ control, name: "additionalVitals" });

//     const selectedAdditionalIds = useMemo(
//         () =>
//             new Set(
//                 (watchedAdditional ?? [])
//                     .map((r) => r?.vitalTypeId)
//                     .filter(Boolean)
//             ),
//         [watchedAdditional]
//     );

//     // Union of all occupied vital IDs for duplicate prevention
//     const occupiedVitalIds = useMemo(
//         () => new Set([...mandatoryVitalIds, ...selectedAdditionalIds]),
//         [mandatoryVitalIds, selectedAdditionalIds]
//     );

//     // ── isMandatoryComplete: all mandatory rows have a value ───────────────────
//     // useWatch (not watch) gives a reactive subscription that triggers re-renders
//     const watchedMandatory = useWatch({ control, name: "mandatory" });

//     const isMandatoryComplete = useMemo(() => {
//         const vitals = mandatoryVitals?.vitals ?? [];
//         if (!vitals.length) return false;
//         return vitals.every(
//             (v) => String(watchedMandatory?.[v.id] ?? "").trim() !== ""
//         );
//     }, [watchedMandatory, mandatoryVitals]);

//     // ── BMI: computed from mandatory Height (cm) + Weight (kg), WHO formula ───
//     const heightVitalId = useMemo(
//         () => (mandatoryVitals?.vitals ?? []).find((v) => v.name === "Height")?.id,
//         [mandatoryVitals]
//     );
//     const weightVitalId = useMemo(
//         () => (mandatoryVitals?.vitals ?? []).find((v) => v.name === "Weight")?.id,
//         [mandatoryVitals]
//     );
//     const bmi = useMemo(() => {
//         const heightCm = Number(watchedMandatory?.[heightVitalId]);
//         const weightKg = Number(watchedMandatory?.[weightVitalId]);
//         if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return null;
//         const heightM = heightCm / 100;
//         const value = weightKg / (heightM * heightM);
//         return Number.isFinite(value) ? Math.round(value * 10) / 10 : null;
//     }, [watchedMandatory, heightVitalId, weightVitalId]);

//     const bmiClassification = useMemo(() => {
//         if (bmi == null) return null;
//         if (bmi < 18.5) return t("triage.vitals.bmi.underweight");
//         if (bmi < 25) return t("triage.vitals.bmi.normal");
//         if (bmi < 30) return t("triage.vitals.bmi.overweight");
//         return t("triage.vitals.bmi.obese");
//     }, [bmi, t]);

//     // ── Handlers: Additional Vitals ───────────────────────────────────────────
//     const handleAppendAdditional = () => {
//         append({
//             vitalTypeId: null,
//             vitalTypeName: "",
//             value: "",
//             unit: "",
//             referenceRangeMin: null,
//             referenceRangeMax: null,
//         });
//     };

//     const handleRemoveAdditional = (index) => {
//         remove(index);
//     };

//     // ── Recorded Sessions Table Data ──────────────────────────────────────────
//     // const vitalSessionTableData = useMemo(() => {
//     //     if (!vitalSession?.length) return [];
//     //     return vitalSession.flatMap((session) =>
//     //         session.vitalValues.map((vital) => ({
//     //             id: vital.id,
//     //             vitalTypeName: vital.vitalType?.name,
//     //             value: `${vital.value}${vital.unit}`,
//     //             recordedAt: new Date(session.recordedOn).toLocaleString("en-IN", {
//     //                 day: "numeric",
//     //                 month: "long",
//     //                 year: "numeric",
//     //                 hour: "numeric",
//     //                 minute: "2-digit",
//     //                 hour12: true,
//     //             }),
//     //             normalRange:
//     //                 vital.vitalType?.referenceRangeMin != null &&
//     //                     vital.vitalType?.referenceRangeMax != null
//     //                     ? `${vital.vitalType.referenceRangeMin} – ${vital.vitalType.referenceRangeMax} ${vital.vitalType.unit}`
//     //                     : "—",
//     //         }))
//     //     );
//     // }, [vitalSession]);

//     const vitalSessionTableData = useMemo(() => {
//         if (!vitalSession?.length) return [];

//         return vitalSession.flatMap((session) =>
//             session.vitalValues.map((vital) => {
//                 const value = Number(vital.value);
//                 const min = vital.vitalType?.referenceRangeMin;
//                 const max = vital.vitalType?.referenceRangeMax;

//                 let status = "NORMAL";

//                 if (min != null && max != null) {
//                     if (value < min) status = "LOW";
//                     else if (value > max) status = "HIGH";
//                 }

//                 return {
//                     id: vital.id,
//                     vitalTypeName: vital.vitalType?.name,
//                     value: `${vital.value} ${vital.unit}`,
//                     numericValue: value, // optional, useful later
//                     recordedAt: formatDate(session.recordedOn), // optional, useful later
//                     normalRange:
//                         min != null && max != null
//                             ? `${min} – ${max} ${vital.vitalType.unit}`
//                             : "—",
//                     status,
//                     isNormal: status === "NORMAL",
//                 };
//             })
//         );
//     }, [vitalSession, lang]);

//     // ── Submission ────────────────────────────────────────────────────────────
//     const handleVitalsSubmit = handleSubmit(async (data) => {
//         if (!opVisitId) {
//             showAlert(
//                 "error",
//                 t("triage.toast.vitalsNotInQueue", {
//                     patientId: `\u2068${patientId}\u2069`,
//                 })
//             );
//             return;
//         }

//         // Build mandatory vitals payload
//         const mandatoryPayload = (mandatoryVitals?.vitals ?? []).map((v) => ({
//             vitalTypeId: v.id,
//             vitalTypeName: v.name,
//             value: String(data.mandatory[v.id]).trim(),
//             unit: v.unit ?? "",
//         }));

//         // Build additional vitals payload (only filled rows)
//         const additionalPayload = (data.additionalVitals ?? [])
//             .filter((r) => r.vitalTypeId && String(r.value ?? "").trim())
//             .map((r) => ({
//                 vitalTypeId: r.vitalTypeId,
//                 vitalTypeName: r.vitalTypeName ?? "",
//                 value: String(r.value).trim(),
//                 unit: r.unit ?? "",
//             }));

//         // Auto-include the computed BMI alongside the entered vitals — the
//         // nurse never has to pick it manually from the additional-vitals list.
//         const bmiPayload =
//             bmi != null && bmiVitalType
//                 ? [
//                       {
//                           vitalTypeId: bmiVitalType.id,
//                           vitalTypeName: bmiVitalType.name,
//                           value: String(bmi),
//                           unit: bmiVitalType.unit ?? "",
//                       },
//                   ]
//                 : [];

//         const payload = {
//             opVisitId,
//             recordedBy: userId,
//             tenantId,
//             entityId,
//             vitals: [...mandatoryPayload, ...additionalPayload, ...bmiPayload],
//         };

//         try {
//             const result = await recordVitals(payload).unwrap();

//             const hasCritical =
//                 result?.data?.hasCriticalAlerts ?? result?.hasCriticalAlerts ?? false;
//             const alerts = result?.data?.alerts ?? result?.alerts ?? [];
//             const abnormalCount =
//                 result?.data?.abnormalCount ?? result?.abnormalCount ?? 0;

//             if (hasCritical && alerts.length > 0) {
//                 setCriticalAlerts(alerts);
//                 setShowCriticalModal(true);
//             } else if (abnormalCount > 0) {
//                 setAbnormalBanner(alerts);
//                 Swal.fire({
//                     icon: "warning",
//                     title: t("triage.toast.abnormalVitalsTitle"),
//                     html: alerts
//                         .map((a) => `<p>⚠️ <b>${a.vitalType}</b>: ${a.message}</p>`)
//                         .join(""),
//                     confirmButtonColor: "#446986",
//                 });
//             } else {
//                 showAlert("success", t("triage.toast.vitalsRecorded"));
//                 // Reset form to blank mandatory rows + clear additional
//                 reset({
//                     mandatory: mandatoryDefaultValues,
//                     additionalVitals: [],
//                 });
//             }
//         } catch {
//             showAlert("error", t("triage.toast.vitalsFailed"));
//         }
//     });

//     // ── Alert Handlers ────────────────────────────────────────────────────────
//     const handleAcknowledgeAlert = async (alertId) => {
//         try {
//             await acknowledgeAlert({ alertId, acknowledgedBy: userId }).unwrap();
//             setCriticalAlerts((prev) => prev.filter((a) => a.id !== alertId));
//             if (criticalAlerts.length <= 1) setShowCriticalModal(false);
//         } catch {
//             /* ignore */
//         }
//     };

//     const handleCloseCriticalModal = () => {
//         setShowCriticalModal(false);
//         // Vitals were already persisted — reset the form to blank so the
//         // nurse cannot accidentally re-submit the same session.
//         reset({
//             mandatory: mandatoryDefaultValues,
//             additionalVitals: [],
//         });
//     };

//     // ── Return ────────────────────────────────────────────────────────────────
//     return {
//         // RHF methods object (for FormProvider)
//         methods,
//         // Individual RHF helpers (for column builders / child components)
//         control,
//         errors,
//         watch,
//         setValue,

//         // Mandatory vitals data
//         mandatoryVitals,
//         isMandatoryVitalsLoading,
//         isMandatoryComplete,
//         mandatoryVitalIds,

//         // Auto-calculated BMI (from mandatory Height + Weight)
//         bmi,
//         bmiClassification,

//         // Additional vitals field array
//         fields,
//         handleAppendAdditional,
//         handleRemoveAdditional,

//         // Duplicate prevention
//         occupiedVitalIds,
//         selectedAdditionalIds,

//         // Recorded sessions
//         vitalSessionTableData,

//         // Alert state
//         abnormalBanner,
//         showCriticalModal,
//         criticalAlerts,

//         // Loading / submit
//         savingVitals,
//         handleVitalsSubmit,
//         handleAcknowledgeAlert,
//         handleCloseCriticalModal,
//     };
// }







"use client";
import { useMemo, useState, useEffect } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import Swal from "sweetalert2";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

import {
    useGetRequiredVitalsQuery,
    useLazyGetVitalTypeMasterListQuery,
} from "@/features/api/vitalApi";
import {
    useRecordVitalsMutation,
    useAcknowledgeVitalAlertMutation,
    useGetVitalSessionByOPVisitIdQuery,
} from "@/features/api/opdWorkflowApi";
import { formatDate } from "@/utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const showAlert = (icon, text) =>
    Swal.fire({ icon, text, confirmButtonColor: "#446986" });

// Vital type names used for the BMI auto-calculation.
// NOTE: name matching is fragile — prefer a stable `code` column in the master later.
const VITAL_NAMES = {
    HEIGHT: "Height",
    WEIGHT: "Weight",
    BMI: "Body Mass Index",
};

const findVital = (list, name) => list.find((v) => v.name === name) ?? null;

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

export default function useVitalSigns({
    opVisitId,
    patientId,
    userId,
    tenantId,
    entityId,
}) {
    const t = useT("opd");
    const { lang } = useLocaleFormat();

    // ── Alert / Banner State ───────────────────────────────────────────────────
    const [criticalAlerts, setCriticalAlerts] = useState([]);
    const [showCriticalModal, setShowCriticalModal] = useState(false);
    const [abnormalBanner, setAbnormalBanner] = useState(null);

    // ── Queries ───────────────────────────────────────────────────────────────
    const { data: rawMandatoryVitals, isLoading: isMandatoryVitalsLoading } =
        useGetRequiredVitalsQuery();

    const { data: vitalSession } = useGetVitalSessionByOPVisitIdQuery(opVisitId, {
        skip: !opVisitId,
    });

    // ── Mandatory vital lookups (Height / Weight / BMI) ───────────────────────
    const mandatoryList = useMemo(
        () => rawMandatoryVitals?.vitals ?? [],
        [rawMandatoryVitals]
    );

    const heightVital = useMemo(
        () => findVital(mandatoryList, VITAL_NAMES.HEIGHT),
        [mandatoryList]
    );
    const weightVital = useMemo(
        () => findVital(mandatoryList, VITAL_NAMES.WEIGHT),
        [mandatoryList]
    );
    const bmiMandatoryVital = useMemo(
        () => findVital(mandatoryList, VITAL_NAMES.BMI),
        [mandatoryList]
    );

    const heightVitalId = heightVital?.id;
    const weightVitalId = weightVital?.id;
    const bmiVitalId = bmiMandatoryVital?.id;

    // Rows the nurse cannot type into (auto-calculated)
    const computedVitalIds = useMemo(
        () => new Set(bmiVitalId ? [bmiVitalId] : []),
        [bmiVitalId]
    );

    // Display order: Height → Weight → BMI first, then the rest in API order
    const mandatoryVitals = useMemo(() => {
        if (!rawMandatoryVitals) return rawMandatoryVitals;
        const priorityIds = [heightVitalId, weightVitalId, bmiVitalId].filter(
            Boolean
        );
        const top = priorityIds
            .map((id) => mandatoryList.find((v) => v.id === id))
            .filter(Boolean);
        const rest = mandatoryList.filter((v) => !priorityIds.includes(v.id));
        return { ...rawMandatoryVitals, vitals: [...top, ...rest] };
    }, [rawMandatoryVitals, mandatoryList, heightVitalId, weightVitalId, bmiVitalId]);

    // Fallback: if BMI is NOT configured as mandatory, fetch its type from the
    // master list so the computed value can still be sent with the vitals.
    const [fetchBmiType, { data: bmiTypeResponse }] =
        useLazyGetVitalTypeMasterListQuery();

    useEffect(() => {
        if (isMandatoryVitalsLoading || bmiVitalId) return;
        fetchBmiType({ search: VITAL_NAMES.BMI, pageSize: 5, isRequired: false });
    }, [fetchBmiType, isMandatoryVitalsLoading, bmiVitalId]);

    const bmiFallbackVitalType = useMemo(() => {
        const list = bmiTypeResponse?.data ?? bmiTypeResponse ?? [];
        return Array.isArray(list) ? findVital(list, VITAL_NAMES.BMI) : null;
    }, [bmiTypeResponse]);

    // ── Mutations ─────────────────────────────────────────────────────────────
    const [recordVitals, { isLoading: savingVitals }] = useRecordVitalsMutation();
    const [acknowledgeAlert] = useAcknowledgeVitalAlertMutation();

    // ── Build defaultValues from mandatory vitals ──────────────────────────────
    const mandatoryDefaultValues = useMemo(() => {
        const mandatory = {};
        mandatoryList.forEach((v) => {
            mandatory[v.id] = "";
        });
        return mandatory;
    }, [mandatoryList]);

    // ── React Hook Form Setup ─────────────────────────────────────────────────
    const methods = useForm({
        defaultValues: {
            mandatory: mandatoryDefaultValues,
            additionalVitals: [],
        },
        mode: "onSubmit",
    });

    const {
        control,
        handleSubmit,
        watch,
        reset,
        setValue,
        getValues,
        formState: { errors },
    } = methods;

    const resetForm = () =>
        reset({ mandatory: mandatoryDefaultValues, additionalVitals: [] });

    // ── Reset form when mandatory vitals API loads ─────────────────────────────
    useEffect(() => {
        if (!mandatoryList.length) return;
        reset({ mandatory: mandatoryDefaultValues, additionalVitals: [] });
    }, [mandatoryList, mandatoryDefaultValues, reset]);

    // ── Field Array for Additional Vitals ─────────────────────────────────────
    const { fields, append, remove } = useFieldArray({
        control,
        name: "additionalVitals",
    });

    // ── Derived: IDs already occupied (mandatory + selected additional) ────────
    const mandatoryVitalIds = useMemo(
        () => new Set(mandatoryList.map((v) => v.id)),
        [mandatoryList]
    );

    const watchedAdditional = useWatch({ control, name: "additionalVitals" });

    const selectedAdditionalIds = useMemo(
        () =>
            new Set(
                (watchedAdditional ?? []).map((r) => r?.vitalTypeId).filter(Boolean)
            ),
        [watchedAdditional]
    );

    const occupiedVitalIds = useMemo(() => {
        const ids = new Set([...mandatoryVitalIds, ...selectedAdditionalIds]);
        // BMI is auto-calculated — never let it be picked manually
        if (bmiFallbackVitalType?.id) ids.add(bmiFallbackVitalType.id);
        return ids;
    }, [mandatoryVitalIds, selectedAdditionalIds, bmiFallbackVitalType]);

    // ── Watch mandatory values ─────────────────────────────────────────────────
    const watchedMandatory = useWatch({ control, name: "mandatory" });

    // ── BMI: weight (kg) / height (m)², rounded to 1 decimal ──────────────────
    const bmi = useMemo(() => {
        const heightRaw = Number(watchedMandatory?.[heightVitalId]);
        const weightKg = Number(watchedMandatory?.[weightVitalId]);
        if (!(heightRaw > 0) || !(weightKg > 0)) return null;

        const heightUnit = String(heightVital?.unit ?? "cm").trim().toLowerCase();
        const heightM = heightUnit === "m" ? heightRaw : heightRaw / 100;

        const value = weightKg / (heightM * heightM);
        return Number.isFinite(value) ? Math.round(value * 10) / 10 : null;
    }, [watchedMandatory, heightVitalId, weightVitalId, heightVital]);

    // Write the computed BMI into the BMI row whenever Height/Weight change
    useEffect(() => {
        if (!bmiVitalId) return;
        const path = `mandatory.${bmiVitalId}`;
        const next = bmi != null ? String(bmi) : "";
        if (getValues(path) !== next) {
            setValue(path, next, { shouldDirty: true, shouldValidate: false });
        }
    }, [bmi, bmiVitalId, getValues, setValue]);

    const bmiClassification = useMemo(() => {
        if (bmi == null) return null;
        if (bmi < 18.5) return t("triage.vitals.bmi.underweight");
        if (bmi < 25) return t("triage.vitals.bmi.normal");
        if (bmi < 30) return t("triage.vitals.bmi.overweight");
        return t("triage.vitals.bmi.obese");
    }, [bmi, t]);

    // ── isMandatoryComplete: all nurse-entered mandatory rows have a value ─────
    const isMandatoryComplete = useMemo(() => {
        if (!mandatoryList.length) return false;
        return mandatoryList
            .filter((v) => !computedVitalIds.has(v.id))
            .every((v) => String(watchedMandatory?.[v.id] ?? "").trim() !== "");
    }, [watchedMandatory, mandatoryList, computedVitalIds]);

    // ── Handlers: Additional Vitals ───────────────────────────────────────────
    const handleAppendAdditional = () => {
        append({
            vitalTypeId: null,
            vitalTypeName: "",
            value: "",
            unit: "",
            referenceRangeMin: null,
            referenceRangeMax: null,
        });
    };

    const handleRemoveAdditional = (index) => {
        remove(index);
    };

    // ── Recorded Sessions Table Data ──────────────────────────────────────────
    const vitalSessionTableData = useMemo(() => {
        if (!vitalSession?.length) return [];

        return vitalSession.flatMap((session) =>
            session.vitalValues.map((vital) => {
                const value = Number(vital.value);
                const min = vital.vitalType?.referenceRangeMin;
                const max = vital.vitalType?.referenceRangeMax;

                let status = "NORMAL";
                if (min != null && max != null) {
                    if (value < min) status = "LOW";
                    else if (value > max) status = "HIGH";
                }

                return {
                    id: vital.id,
                    vitalTypeName: vital.vitalType?.name,
                    value: `${vital.value} ${vital.unit}`,
                    numericValue: value,
                    recordedAt: formatDate(session.recordedOn),
                    normalRange:
                        min != null && max != null
                            ? `${min} – ${max} ${vital.vitalType.unit}`
                            : "—",
                    status,
                    isNormal: status === "NORMAL",
                };
            })
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [vitalSession, lang]);

    // ── Submission ────────────────────────────────────────────────────────────
    const handleVitalsSubmit = handleSubmit(async (data) => {
        if (!opVisitId) {
            showAlert(
                "error",
                t("triage.toast.vitalsNotInQueue", {
                    patientId: `\u2068${patientId}\u2069`,
                })
            );
            return;
        }

        // Mandatory vitals (BMI row included — its value is auto-filled).
        // Skip empty rows (e.g. BMI when height/weight are invalid).
        const mandatoryPayload = mandatoryList
            .map((v) => ({
                vitalTypeId: v.id,
                vitalTypeName: v.name,
                value: String(data.mandatory?.[v.id] ?? "").trim(),
                unit: v.unit ?? "",
            }))
            .filter((v) => v.value !== "");

        // Additional vitals (only filled rows)
        const additionalPayload = (data.additionalVitals ?? [])
            .filter((r) => r.vitalTypeId && String(r.value ?? "").trim())
            .map((r) => ({
                vitalTypeId: r.vitalTypeId,
                vitalTypeName: r.vitalTypeName ?? "",
                value: String(r.value).trim(),
                unit: r.unit ?? "",
            }));

        // BMI fallback — only when BMI is NOT a mandatory row (avoids duplicates)
        const bmiPayload =
            !bmiVitalId && bmi != null && bmiFallbackVitalType
                ? [
                      {
                          vitalTypeId: bmiFallbackVitalType.id,
                          vitalTypeName: bmiFallbackVitalType.name,
                          value: String(bmi),
                          unit: bmiFallbackVitalType.unit ?? "",
                      },
                  ]
                : [];

        const payload = {
            opVisitId,
            recordedBy: userId,
            tenantId,
            entityId,
            vitals: [...mandatoryPayload, ...additionalPayload, ...bmiPayload],
        };

        try {
            const result = await recordVitals(payload).unwrap();

            const hasCritical =
                result?.data?.hasCriticalAlerts ?? result?.hasCriticalAlerts ?? false;
            const alerts = result?.data?.alerts ?? result?.alerts ?? [];
            const abnormalCount =
                result?.data?.abnormalCount ?? result?.abnormalCount ?? 0;

            if (hasCritical && alerts.length > 0) {
                setCriticalAlerts(alerts);
                setShowCriticalModal(true);
            } else if (abnormalCount > 0) {
                setAbnormalBanner(alerts);
                Swal.fire({
                    icon: "warning",
                    title: t("triage.toast.abnormalVitalsTitle"),
                    html: alerts
                        .map((a) => `<p>⚠️ <b>${a.vitalType}</b>: ${a.message}</p>`)
                        .join(""),
                    confirmButtonColor: "#446986",
                });
            } else {
                showAlert("success", t("triage.toast.vitalsRecorded"));
                resetForm();
            }
        } catch {
            showAlert("error", t("triage.toast.vitalsFailed"));
        }
    });

    // ── Alert Handlers ────────────────────────────────────────────────────────
    const handleAcknowledgeAlert = async (alertId) => {
        try {
            await acknowledgeAlert({ alertId, acknowledgedBy: userId }).unwrap();
            setCriticalAlerts((prev) => {
                const next = prev.filter((a) => a.id !== alertId);
                if (next.length === 0) setShowCriticalModal(false);
                return next;
            });
        } catch {
            /* ignore */
        }
    };

    const handleCloseCriticalModal = () => {
        setShowCriticalModal(false);
        // Vitals are already saved — clear the form so they can't be re-submitted
        resetForm();
    };

    // ── Return ────────────────────────────────────────────────────────────────
    return {
        // RHF
        methods,
        control,
        errors,
        watch,
        setValue,

        // Mandatory vitals (ordered: Height → Weight → BMI → rest)
        mandatoryVitals,
        isMandatoryVitalsLoading,
        isMandatoryComplete,
        mandatoryVitalIds,
        computedVitalIds,

        // Auto-calculated BMI
        bmi,
        bmiClassification,

        // Additional vitals
        fields,
        handleAppendAdditional,
        handleRemoveAdditional,

        // Duplicate prevention
        occupiedVitalIds,
        selectedAdditionalIds,

        // Recorded sessions
        vitalSessionTableData,

        // Alerts
        abnormalBanner,
        showCriticalModal,
        criticalAlerts,

        // Submit
        savingVitals,
        handleVitalsSubmit,
        handleAcknowledgeAlert,
        handleCloseCriticalModal,
    };
}