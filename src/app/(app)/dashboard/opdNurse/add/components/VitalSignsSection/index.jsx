// "use client";
// import React, { useMemo } from "react";
// import { FormProvider } from "react-hook-form";

// import useVitalSigns from "../../hooks/useVitalSigns";
// import { useT } from "@/lib/i18n/useT";
// import { keySlug } from "@/lib/i18n/slug";
// import { useVitalTypeList } from "@/hooks/useAsyncOptions/useVitalTypeMasterList";

// import MandatoryVitalTable from "./MandatoryVitalTable";
// import AdditionalVitalTable from "./AdditionalVitalTable";
// import CriticalAlertModal from "../showCriticalModal";
// import DataTable from "@/components/reuseableComponents/DataTable";
// import {
//   FiArrowDownCircle,
//   FiArrowUpCircle,
//   FiCheckCircle,
// } from "react-icons/fi";

// const getVitalSessionColumns = (t) => [
//   {
//     header: t("vitals.sessions.columns.vitalType"),
//     accessor: "vitalTypeName",
//     render: (row) => (
//       <div className="py-2">
//         <span className="font-medium text-gray-800 text-md">
//           {row.vitalTypeName}
//         </span>
//       </div>
//     ),
//   },
//   {
//     header: t("vitals.sessions.columns.value"),
//     accessor: "value",
//     render: (row) => {
//       if (row.status === "NORMAL") {
//         return (
//           <span className="font-medium text-gray-800 px-2">
//             <bdi>{row.value}</bdi>
//           </span>
//         );
//       }

//       return (
//         <div
//           className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold ${
//             row.status === "HIGH"
//               ? " text-red-600"
//               : " text-orange-600"
//           }`}
//           title={
//             row.status === "HIGH"
//               ? t("vitals.sessions.aboveRange")
//               : t("vitals.sessions.belowRange")
//           }
//         >
//             <span>
//               <bdi>{row.value}</bdi>
//             </span>
//           {row.status === "HIGH" ? (
//             <FiArrowUpCircle size={15} />
//           ) : (
//             <FiArrowDownCircle size={15} />
//           )}

//         </div>
//       );
//     },
//   },
//   {
//     header: t("vitals.sessions.columns.normalRange"),
//     accessor: "normalRange",
//     render: (row) => (
//       <span className="text-gray-600">
//         <bdi>{row.normalRange}</bdi>
//       </span>
//     ),
//   },
//   {
//     header: t("vitals.sessions.columns.recordedAt"),
//     accessor: "recordedAt",
//     render: (row) => (
//       <span className="text-gray-600">
//         <bdi>{row.recordedAt}</bdi>
//       </span>
//     ),
//   },
// ];

// // ─────────────────────────────────────────────────────────────────────────────
// // Component
// // ─────────────────────────────────────────────────────────────────────────────

// const VitalSignsSection = ({
//   opVisitId,
//   patientId,
//   userId,
//   tenantId,
//   entityId,
// }) => {
//   const t = useT("opd");
//   const sessionColumns = useMemo(() => getVitalSessionColumns(t), [t]);

//   // ── Hook: all business logic ──────────────────────────────────────────────
//   const {
//     // RHF
//     methods,
//     control,
//     errors,
//     watch,
//     setValue,

//     // Mandatory vitals
//     mandatoryVitals,
//     isMandatoryVitalsLoading,
//     isMandatoryComplete,
//     bmi,
//     bmiClassification,

//     // Additional vitals
//     fields,
//     handleAppendAdditional,
//     handleRemoveAdditional,
//     occupiedVitalIds,

//     // Recorded sessions
//     vitalSessionTableData,

//     // Alert state
//     abnormalBanner,
//     showCriticalModal,
//     criticalAlerts,
//     handleAcknowledgeAlert,
//     handleCloseCriticalModal,

//     // Submit
//     savingVitals,
//     handleVitalsSubmit,
//   } = useVitalSigns({ opVisitId, patientId, userId, tenantId, entityId });

//   // ── Async select loadOptions (non-mandatory vitals only) ──────────────────
//   // useVitalTypeList returns a stable callback: (search, page, isRequired) => { options, hasMore }
//   const rawLoadOptions = useVitalTypeList();

//   // Wrap to always pass isRequired=false (only non-mandatory vitals in the dropdown)
//   const loadOptions = useMemo(
//     () => (search, page) => rawLoadOptions(search, page, false),
//     [rawLoadOptions]
//   );

//   // ── Submit button state ───────────────────────────────────────────────────
//   const isSubmitDisabled = savingVitals || !isMandatoryComplete;

//   return (
//     // FormProvider exposes the RHF context to all nested components
//     <FormProvider {...methods}>
//       <div className="p-4 space-y-6">
//         {/* Page header */}
//         <div className="flex items-start justify-between">
//           <div>
//             <h2 className="text-2xl font-semibold text-gray-900">
//               {t("vitals.title")}
//             </h2>
//             <p className="text-sm text-gray-500 mt-0.5">
//               {t("vitals.subtitle")}
//             </p>
//           </div>
//           <span className="text-xs font-medium text-red-500 mt-1">
//             * {t("common.required")}
//           </span>
//         </div>

//         {/* ── Section 1: Mandatory Vitals ──────────────────────────────── */}
//         <MandatoryVitalTable
//           mandatoryVitals={mandatoryVitals}
//           isLoading={isMandatoryVitalsLoading}
//           control={control}
//           errors={errors}
//           watch={watch}
//         />

//         {/* ── BMI (auto-calculated from Height + Weight) ───────────────── */}
//         {bmi != null && (
//           <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5">
//             <span className="text-sm font-semibold text-blue-800">
//               {t("vitals.bmi.label")} <bdi>{bmi} kg/m²</bdi>
//             </span>
//             <span className="text-xs text-blue-600">
//               {t("vitals.bmi.note", {
//                 classification: t(
//                   `vitals.bmi.classification.${keySlug(bmiClassification)}`,
//                   { defaultValue: bmiClassification }
//                 ),
//               })}
//             </span>
//           </div>
//         )}

//         {/* ── Section 2: Additional Vitals ─────────────────────────────── */}
//         <AdditionalVitalTable
//           fields={fields}
//           control={control}
//           errors={errors}
//           setValue={setValue}
//           onAppend={handleAppendAdditional}
//           onRemove={handleRemoveAdditional}
//           loadOptions={loadOptions}
//           occupiedVitalIds={occupiedVitalIds}
//         />

//         {/* ── Submit Button ─────────────────────────────────────────────── */}
//         <div className="flex justify-end">
//           <button
//             type="button"
//             onClick={handleVitalsSubmit}
//             disabled={isSubmitDisabled}
//             className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-sm
//                             ${
//                               isSubmitDisabled
//                                 ? "bg-gray-200 text-gray-400 cursor-not-allowed"
//                                 : "bg-red-600 hover:bg-red-700 active:bg-red-800 text-white cursor-pointer"
//                             }`}
//           >
//             {savingVitals ? (
//               <>
//                 <svg
//                   className="animate-spin w-4 h-4"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   aria-hidden="true"
//                 >
//                   <circle
//                     className="opacity-25"
//                     cx="12"
//                     cy="12"
//                     r="10"
//                     stroke="currentColor"
//                     strokeWidth="4"
//                   />
//                   <path
//                     className="opacity-75"
//                     fill="currentColor"
//                     d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
//                   />
//                 </svg>
//                 {t("vitals.recording")}
//               </>
//             ) : (
//               t("vitals.record")
//             )}
//           </button>
//         </div>

//         {/* ── Incomplete mandatory hint ─────────────────────────────────── */}
//         {!isMandatoryComplete && !isMandatoryVitalsLoading && (
//           <p className="text-xs text-amber-600 text-end -mt-3">
//             ⚠ {t("vitals.incompleteHint")}
//           </p>
//         )}

//         {/* ── Recorded Vital Sessions ───────────────────────────────────── */}
//         {vitalSessionTableData?.length > 0 && (
//           <div>
//             <h3 className="text-xl font-semibold mb-3 text-gray-700">
//               {t("vitals.sessions.title")}
//             </h3>
//             <DataTable
//               columns={sessionColumns}
//               data={vitalSessionTableData}
//               height="auto"
//               cardShow="true"
//               showSearchAndFilter={false}
//               showGlobalSearch={false}
//             />
//           </div>
//         )}

//         {/* ── Abnormal Banner ───────────────────────────────────────────── */}
//         {abnormalBanner && !showCriticalModal && (
//           <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
//             <p className="font-semibold text-yellow-800 mb-2">
//               ⚠️ {t("vitals.abnormalBanner")}
//             </p>
//             {abnormalBanner.map((a) => (
//               <p key={a.vitalType} className="text-sm text-yellow-700">
//                 {a.vitalType}: {a.message}
//               </p>
//             ))}
//           </div>
//         )}

//         {/* ── Critical Alert Modal ──────────────────────────────────────── */}
//         {showCriticalModal && (
//           <CriticalAlertModal
//             open={showCriticalModal}
//             alerts={criticalAlerts}
//             onClose={handleCloseCriticalModal}
//             onAcknowledge={handleAcknowledgeAlert}
//           />
//         )}
//       </div>
//     </FormProvider>
//   );
// };

// export default VitalSignsSection;




"use client";
import React, { useMemo } from "react";
import { FormProvider } from "react-hook-form";

import useVitalSigns from "../../hooks/useVitalSigns";
import { useT } from "@/lib/i18n/useT";
import { useVitalTypeList } from "@/hooks/useAsyncOptions/useVitalTypeMasterList";

import MandatoryVitalTable from "./MandatoryVitalTable";
import AdditionalVitalTable from "./AdditionalVitalTable";
import CriticalAlertModal from "../showCriticalModal";
import DataTable from "@/components/reuseableComponents/DataTable";
import { FiArrowDownCircle, FiArrowUpCircle } from "react-icons/fi";

const getVitalSessionColumns = (t) => [
  {
    header: t("vitals.sessions.columns.vitalType"),
    accessor: "vitalTypeName",
    render: (row) => (
      <div className="py-2">
        <span className="font-medium text-gray-800 text-md">
          {row.vitalTypeName}
        </span>
      </div>
    ),
  },
  {
    header: t("vitals.sessions.columns.value"),
    accessor: "value",
    render: (row) => {
      if (row.status === "NORMAL") {
        return (
          <span className="font-medium text-gray-800 px-2">
            <bdi>{row.value}</bdi>
          </span>
        );
      }

      const isHigh = row.status === "HIGH";
      return (
        <div
          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold ${
            isHigh ? "text-red-600" : "text-orange-600"
          }`}
          title={
            isHigh
              ? t("vitals.sessions.aboveRange")
              : t("vitals.sessions.belowRange")
          }
        >
          <span>
            <bdi>{row.value}</bdi>
          </span>
          {isHigh ? (
            <FiArrowUpCircle size={15} />
          ) : (
            <FiArrowDownCircle size={15} />
          )}
        </div>
      );
    },
  },
  {
    header: t("vitals.sessions.columns.normalRange"),
    accessor: "normalRange",
    render: (row) => (
      <span className="text-gray-600">
        <bdi>{row.normalRange}</bdi>
      </span>
    ),
  },
  {
    header: t("vitals.sessions.columns.recordedAt"),
    accessor: "recordedAt",
    render: (row) => (
      <span className="text-gray-600">
        <bdi>{row.recordedAt}</bdi>
      </span>
    ),
  },
];

const VitalSignsSection = ({
  opVisitId,
  patientId,
  userId,
  tenantId,
  entityId,
}) => {
  const t = useT("opd");
  const sessionColumns = useMemo(() => getVitalSessionColumns(t), [t]);

  const {
    methods,
    control,
    errors,
    watch,
    setValue,

    mandatoryVitals,
    isMandatoryVitalsLoading,
    isMandatoryComplete,
    computedVitalIds,

    fields,
    handleAppendAdditional,
    handleRemoveAdditional,
    occupiedVitalIds,

    vitalSessionTableData,

    abnormalBanner,
    showCriticalModal,
    criticalAlerts,
    handleAcknowledgeAlert,
    handleCloseCriticalModal,

    savingVitals,
    handleVitalsSubmit,
  } = useVitalSigns({ opVisitId, patientId, userId, tenantId, entityId });

  // Non-mandatory vitals only in the "Add More Vital" dropdown
  const rawLoadOptions = useVitalTypeList();
  const loadOptions = useMemo(
    () => (search, page) => rawLoadOptions(search, page, false),
    [rawLoadOptions]
  );

  const isSubmitDisabled = savingVitals || !isMandatoryComplete;

  return (
    <FormProvider {...methods}>
      <div className="p-4 space-y-6">
        {/* Page header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">
              {t("vitals.title")}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {t("vitals.subtitle")}
            </p>
          </div>
          <span className="text-xs font-medium text-red-500 mt-1">
            * {t("common.required")}
          </span>
        </div>

        {/* Mandatory Vitals — Height → Weight → BMI (auto) → rest */}
        <MandatoryVitalTable
          mandatoryVitals={mandatoryVitals}
          computedVitalIds={computedVitalIds}
          isLoading={isMandatoryVitalsLoading}
          control={control}
          errors={errors}
          watch={watch}
        />

        {/* Additional Vitals */}
        <AdditionalVitalTable
          fields={fields}
          control={control}
          errors={errors}
          setValue={setValue}
          onAppend={handleAppendAdditional}
          onRemove={handleRemoveAdditional}
          loadOptions={loadOptions}
          occupiedVitalIds={occupiedVitalIds}
        />

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleVitalsSubmit}
            disabled={isSubmitDisabled}
            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-sm ${
              isSubmitDisabled
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-red-600 hover:bg-red-700 active:bg-red-800 text-white cursor-pointer"
            }`}
          >
            {savingVitals ? (
              <>
                <svg
                  className="animate-spin w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                {t("vitals.recording")}
              </>
            ) : (
              t("vitals.record")
            )}
          </button>
        </div>

        {/* Incomplete mandatory hint */}
        {!isMandatoryComplete && !isMandatoryVitalsLoading && (
          <p className="text-xs text-amber-600 text-end -mt-3">
            ⚠ {t("vitals.incompleteHint")}
          </p>
        )}

        {/* Recorded Vital Sessions */}
        {vitalSessionTableData?.length > 0 && (
          <div>
            <h3 className="text-xl font-semibold mb-3 text-gray-700">
              {t("vitals.sessions.title")}
            </h3>
            <DataTable
              columns={sessionColumns}
              data={vitalSessionTableData}
              height="auto"
              cardShow="true"
              showSearchAndFilter={false}
              showGlobalSearch={false}
            />
          </div>
        )}

        {/* Abnormal Banner */}
        {abnormalBanner && !showCriticalModal && (
          <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
            <p className="font-semibold text-yellow-800 mb-2">
              ⚠️ {t("vitals.abnormalBanner")}
            </p>
            {abnormalBanner.map((a) => (
              <p key={a.vitalType} className="text-sm text-yellow-700">
                {a.vitalType}: {a.message}
              </p>
            ))}
          </div>
        )}

        {/* Critical Alert Modal */}
        {showCriticalModal && (
          <CriticalAlertModal
            open={showCriticalModal}
            alerts={criticalAlerts}
            onClose={handleCloseCriticalModal}
            onAcknowledge={handleAcknowledgeAlert}
          />
        )}
      </div>
    </FormProvider>
  );
};

export default VitalSignsSection;
