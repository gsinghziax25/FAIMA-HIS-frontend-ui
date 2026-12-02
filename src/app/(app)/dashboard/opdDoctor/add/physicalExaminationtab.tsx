// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import {
//   useAddPhysicalExaminationMutation,
//   useGetPhysicalExaminationOpdVisitQuery,
// } from "@/features/api/physicalExamination";
// import { useGetAssessmentMasterQuery } from "@/features/api/opdMasterApi";
// import { useAuth } from "@/hooks/useAuth";
// import DataTable from "@/components/reuseableComponents/DataTable";
// import { Button } from "@/components/ui/button";
// import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

// const defaultEntry = {
//   id: null,
//   assessmentTypeId: "",
//   assessmentTypeLabel: "",
//   findings: "",
//   isNormal: "yes",
//   abnormalFindings: "",
// };

// const physicalExaminationColumns = [
//   { header: "Asssessment Type", accessor: "assessmentTypeId", sortable: true },
//   { header: "Abnormal Findings", accessor: "abnormalFindings", sortable: true },
//   {
//     header: "Is Normal",
//     accessor: "isNormal",
//     sortable: true,
//     render: (row: any) => {
//       return <span>{row.isNormal === true ? "yes" : "No"}</span>;
//     },
//   },
//   { header: "Findings", accessor: "findings", sortable: true },
// ];

// export default function PhysicalExaminationTab({
//   opVisitId,
// }: {
//   opVisitId?: string | null;
// }) {
//   const { user } = useAuth();
//   const [entry, setEntry] = useState({ ...defaultEntry });
//   const [entries, setEntries] = useState<any[]>([]);

//   const {
//     data: assessmentTypeList,
//     isLoading,
//     isError,
//   } = useGetAssessmentMasterQuery(undefined);

//   const {
//     data: getPhycalExaminationData,
//     isLoading: medicinesLoading,
//     isError: medicinesError,
//     refetch: refetchDiagnosisSavedList,
//   } = useGetPhysicalExaminationOpdVisitQuery(opVisitId, {
//     skip: !opVisitId,
//     refetchOnMountOrArgChange: true,
//   });

//   const assessmentTypeOptions = useMemo(
//     () =>
//       assessmentTypeList?.data?.map((e: any) => ({
//         label: e.name,
//         value: e.id,
//       })) || [],
//     [assessmentTypeList?.data]
//   );

//   const savedPhysicalExaminations = useMemo(() => {
//     const response = getPhycalExaminationData as any;

//     if (Array.isArray(response)) {
//       return response;
//     }

//     if (Array.isArray(response?.data)) {
//       return response.data;
//     }

//     if (response && typeof response === "object" && response.assessmentTypeId) {
//       return [response];
//     }

//     return [];
//   }, [getPhycalExaminationData]);

//   useEffect(() => {
//     const savedEntry = savedPhysicalExaminations[0];

//     if (!savedEntry) {
//       return;
//     }

//     const selectedAssessment = assessmentTypeOptions.find(
//       (item: any) => item.value === savedEntry?.assessmentTypeId
//     );

//     setEntry({
//       id: savedEntry?.id || null,
//       assessmentTypeId: savedEntry?.assessmentTypeId || "",
//       assessmentTypeLabel:
//         selectedAssessment?.label || savedEntry?.assessmentTypeName || "",
//       findings: savedEntry?.findings || "",
//       isNormal: savedEntry?.isNormal === false ? "no" : "yes",
//       abnormalFindings: savedEntry?.abnormalFindings || "",
//     });
//   }, [savedPhysicalExaminations, assessmentTypeOptions]);

//   const tableData = useMemo(() => {
//     return savedPhysicalExaminations?.map((item: any) => {
//       const selectedAssessment = assessmentTypeOptions.find(
//         (option: any) => option.value === item?.assessmentTypeId
//       );

//       return {
//         assessmentTypeId:
//           selectedAssessment?.label ||
//           item?.assessmentTypeName ||
//           item?.assessmentTypeId ||
//           "-",
//         findings: item?.findings || "-",
//         isNormal: item?.isNormal,
//         abnormalFindings: item?.abnormalFindings || "-",
//       };
//     });
//   }, [assessmentTypeOptions, savedPhysicalExaminations]);

//   const [postPhysicalExaminationByDoc, { isLoading: isSavingDiagnosis }] = useAddPhysicalExaminationMutation();

//   const handleChange = (
//     e: React.ChangeEvent<
//       HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
//     >
//   ) => {
//     const { name, value } = e.target;

//     if (name === "assessmentTypeId") {
//       const selected = assessmentTypeOptions.find(
//         (item: any) => item.value === value
//       );
//       setEntry((prev) => ({
//         ...prev,
//         assessmentTypeId: value,
//         assessmentTypeLabel: selected?.label || "",
//       }));
//       return;
//     }

//     setEntry((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleAdd = async () => {
//     if (
//       !entry.assessmentTypeId ||
//       !entry.findings.trim() ||
//       (entry.isNormal === "no" && !entry.abnormalFindings.trim())
//     ) {
//       return;
//     }

//     const payload = {
//       opVisitId,
//       assessmentTypeId: entry.assessmentTypeId,
//       findings: entry.findings,
//       isNormal: entry.isNormal === "yes",
//       abnormalFindings: entry.abnormalFindings,
//       examinedBy: user?.userData?.user?.id || null,
//       examinationTime: new Date().toISOString(),
//     };

//     try {
//       await postPhysicalExaminationByDoc(payload).unwrap();
//       const newEntry = { ...entry, id: Date.now() };
//       setEntries((prev) => [newEntry, ...prev]);
//       setEntry({ ...defaultEntry });
//       await refetchDiagnosisSavedList();
//       handleApiSuccess({ en: "Physical examination saved successfully!" });
//     } catch (error) {
//       console.error("Failed to save physical examination:", error);
//       handleApiError(error, "Failed to save physical examination");
//     }
//   };

//   return (
//     <div className="space-y-4">
//       <div className="grid grid-cols-1 gap-3 md:grid-cols-3 items-start">
//         <div>
//           <label className="block text-xs font-medium text-gray-700 mb-1">
//             Assessment Type
//           </label>
//           <select
//             name="assessmentTypeId"
//             value={entry.assessmentTypeId}
//             onChange={handleChange}
//             className="w-full rounded-md border border-gray-200 bg-white p-2 text-sm text-gray-700"
//           >
//             <option value="">Select Assessment Type</option>

//             {assessmentTypeOptions?.map((item: any) => (
//               <option key={item.value} value={item.value}>
//                 {item.label}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div className="md:col-span-2">
//           <label className="block text-xs font-medium text-gray-700 mb-1">
//             Findings
//           </label>
//           <input
//             name="findings"
//             value={entry.findings}
//             onChange={handleChange}
//             placeholder="Example: Heart sounds normal, no murmur"
//             className="w-full rounded-md border border-gray-200 bg-white p-2 text-sm text-gray-700"
//           />
//         </div>
//       </div>

//       <div className="flex items-center gap-6">
//         <div className="flex items-center gap-3">
//           <label className="text-sm font-medium">Is Normal</label>
//           <label className="flex items-center gap-2 text-sm">
//             <input
//               type="radio"
//               name="isNormal"
//               value="yes"
//               checked={entry.isNormal === "yes"}
//               onChange={handleChange}
//             />
//             Yes
//           </label>
//           <label className="flex items-center gap-2 text-sm">
//             <input
//               type="radio"
//               name="isNormal"
//               value="no"
//               checked={entry.isNormal === "no"}
//               onChange={handleChange}
//             />
//             No
//           </label>
//         </div>

//         <div className="flex-1">
//           <label className="block text-xs font-medium text-gray-700 mb-1">
//             Abnormal Findings
//           </label>
//           <input
//             name="abnormalFindings"
//             value={entry.abnormalFindings}
//             onChange={handleChange}
//             placeholder="Describe any abnormal findings"
//             className="w-full rounded-md border border-gray-200 bg-white p-2 text-sm text-gray-700"
//           />
//         </div>
//       </div>
//       <div className="flex items-center justify-end gap-3 mt-10">
//         <Button
//           type="button"
//           variant="outline"
//           onClick={() => setEntry({ ...defaultEntry })}
//         >
//           Cancel
//         </Button>
//         <Button
//           type="button"
//           variant="danger"
//           onClick={handleAdd}
//           // disabled={isSavingDiagnosis}
//         >
//           Add PhysicalExamination
//         </Button>
//       </div>

//       <div className="mt-2 pt-2 border-t border-gray-100">
//         <DataTable
//           columns={physicalExaminationColumns}
//           data={tableData}
//           height="22rem"
//           showSearchAndFilter={false}
//           showGlobalSearch={false}
//         />
//       </div>
//     </div>
//   );
// }


"use client";

import { useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Plus, Loader2, Stethoscope, FileText, AlertTriangle } from "lucide-react";

import {
  useAddPhysicalExaminationMutation,
  useGetPhysicalExaminationOpdVisitQuery,
} from "@/features/api/physicalExamination";
import { useGetAssessmentMasterQuery } from "@/features/api/opdMasterApi";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import Select from "@/components/ui/Select";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";

const labelClass = "block text-xs font-medium text-gray-700 mb-1";
const inputClass =
  "w-full rounded-md border border-gray-200 bg-white p-2 text-sm text-gray-700";

// ── Validation ──
const buildSchema = (t: any) =>
  yup.object().shape({
    assessmentTypeId: yup.string().required(t("physicalTab.validation.assessmentTypeRequired")),
    findings: yup.string().trim().required(t("physicalTab.validation.findingsRequired")),
    isNormal: yup.string().oneOf(["yes", "no"]).required(),
    abnormalFindings: yup.string().when("isNormal", {
      is: "no",
      then: (s) => s.trim().required(t("physicalTab.validation.abnormalRequired")),
      otherwise: (s) => s.notRequired(),
    }),
  });

type FormValues = yup.InferType<ReturnType<typeof buildSchema>>;

const defaultValues: FormValues = {
  assessmentTypeId: "",
  findings: "",
  isNormal: "yes",
  abnormalFindings: "",
};

function ExaminationCardSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2">
        <span className="h-8 w-8 rounded-lg bg-slate-200" />
        <div className="space-y-1.5">
          <div className="h-3.5 w-28 rounded bg-slate-200" />
          <div className="h-2.5 w-16 rounded bg-slate-100" />
        </div>
      </div>
      <div className="mt-4 h-3.5 w-full rounded bg-slate-100" />
      <div className="mt-2 h-3.5 w-2/3 rounded bg-slate-100" />
    </div>
  );
}

export default function PhysicalExaminationTab({
  opVisitId,
}: {
  opVisitId?: string | null;
}) {
  const t = useT("opd");
  const { direction } = useDirection();
  const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const schema = useMemo(() => buildSchema(t), [t]);

  const { data: assessmentTypeList } = useGetAssessmentMasterQuery(undefined);

  const {
    data: getPhycalExaminationData,
    isLoading: examinationsLoading,
    refetch: refetchDiagnosisSavedList,
  } = useGetPhysicalExaminationOpdVisitQuery(opVisitId, {
    skip: !opVisitId,
    refetchOnMountOrArgChange: true,
  });

  const [postPhysicalExaminationByDoc, { isLoading: isSaving }] =
    useAddPhysicalExaminationMutation();

  const assessmentTypeOptions = useMemo(
    () =>
      assessmentTypeList?.data?.map((e: any) => ({
        label: e.name,
        value: e.id,
      })) || [],
    [assessmentTypeList?.data]
  );

  const savedPhysicalExaminations = useMemo(() => {
    const response = getPhycalExaminationData as any;
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (response && typeof response === "object" && response.assessmentTypeId)
      return [response];
    return [];
  }, [getPhycalExaminationData]);

  const examinationCards = useMemo(
    () =>
      savedPhysicalExaminations?.map((item: any, index: number) => {
        const selectedAssessment = assessmentTypeOptions.find(
          (option: any) => option.value === item?.assessmentTypeId
        );
        return {
          id: item?.id ?? index,
          assessmentType:
            selectedAssessment?.label ||
            item?.assessmentTypeName ||
            item?.assessmentTypeId ||
            "-",
          findings: item?.findings || "-",
          isNormal: Boolean(item?.isNormal),
          abnormalFindings: item?.abnormalFindings || "",
        };
      }),
    [assessmentTypeOptions, savedPhysicalExaminations]
  );

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema) as any,
    defaultValues,
  });

  const isNormal = watch("isNormal");

  const onSubmit = async (values: FormValues) => {
    const payload = {
      opVisitId,
      assessmentTypeId: values.assessmentTypeId,
      findings: values.findings,
      isNormal: values.isNormal === "yes",
      abnormalFindings: values.isNormal === "no" ? values.abnormalFindings : "",
      examinedBy: user?.userData?.user?.id || null,
      examinationTime: new Date().toISOString(),
    };

    try {
      await postPhysicalExaminationByDoc(payload).unwrap();
      reset(defaultValues);
      await refetchDiagnosisSavedList();
      handleApiSuccess(t("physicalTab.toast.saved"));
      setDrawerOpen(false);
    } catch (error) {
      console.error("Failed to save physical examination:", error);
      handleApiError(error, t("physicalTab.toast.saveFailed"));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-4 ">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            {t("physicalTab.title")}
          </h2>
          <p className="text-xs text-slate-400">
            {t("physicalTab.recordCount", { count: examinationCards?.length || 0 })}
          </p>
        </div>

        <Drawer
          side={direction === "rtl" ? "left" : "right"}
          size="md"
          width="512px"
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
        >
          <DrawerTrigger>
            <Button variant="danger" className="flex h-10 items-center gap-1.5">
              <Plus size={16} />
              {t("physicalTab.add")}
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>{t("physicalTab.newTitle")}</DrawerHeader>
            <DrawerBody>
              <div className="space-y-5">
                <div>
                  <label className={labelClass}>{t("physicalTab.assessmentType")}</label>
                  <Controller
                    name="assessmentTypeId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        options={assessmentTypeOptions}
                        value={field.value}
                        onChange={(val) => field.onChange(val)}
                        placeholder={t("physicalTab.assessmentTypePlaceholder")}
                        searchPlaceholder={t("physicalTab.assessmentTypeSearch")}
                      />
                    )}
                  />
                  {errors.assessmentTypeId && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.assessmentTypeId.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>{t("physicalTab.findings")}</label>
                  <Controller
                    name="findings"
                    control={control}
                    render={({ field }) => (
                      <textarea
                        {...field}
                        rows={3}
                        placeholder={t("physicalTab.findingsPlaceholder")}
                        className={`${inputClass} resize-none`}
                      />
                    )}
                  />
                  {errors.findings && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.findings.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>{t("physicalTab.isNormal")}</label>
                  <Controller
                    name="isNormal"
                    control={control}
                    render={({ field }) => (
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="radio"
                            checked={field.value === "yes"}
                            onChange={() => field.onChange("yes")}
                          />
                          {t("common.yes")}
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="radio"
                            checked={field.value === "no"}
                            onChange={() => field.onChange("no")}
                          />
                          {t("common.no")}
                        </label>
                      </div>
                    )}
                  />
                </div>

                {isNormal === "no" && (
                  <div>
                    <label className={labelClass}>{t("physicalTab.abnormalFindings")}</label>
                    <Controller
                      name="abnormalFindings"
                      control={control}
                      render={({ field }) => (
                        <textarea
                          {...field}
                          rows={3}
                          placeholder={t("physicalTab.abnormalPlaceholder")}
                          className={`${inputClass} resize-none`}
                        />
                      )}
                    />
                    {errors.abnormalFindings && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.abnormalFindings.message}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </DrawerBody>
            <DrawerFooter>
              <Button type="button" onClick={handleSubmit(onSubmit)} disabled={isSaving}>
                {isSaving ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 size={14} className="animate-spin" /> {t("common.saving")}
                  </span>
                ) : (
                  t("physicalTab.add")
                )}
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>

      {examinationsLoading ? (
        <div className="grid grid-cols-1 gap-4 px-4 pb-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <ExaminationCardSkeleton key={i} />
          ))}
        </div>
      ) : !examinationCards?.length ? (
        <div className="mx-4 mb-4 flex flex-col items-center justify-center rounded-lg border border-gray-100 bg-white px-6 py-14 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 ring-8 ring-blue-50/50">
            <Stethoscope className="h-6 w-6 text-primary" />
          </span>
          <p className="text-sm font-semibold text-slate-800">
            {t("physicalTab.empty.title")}
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
            {t("physicalTab.empty.description")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 px-4 pb-4">
          {examinationCards.map((card) => (
            <div
              key={card.id}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
                    <Stethoscope className="h-4 w-4 text-purple-600" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-primary">
                      {card.assessmentType}
                    </p>
                    <p className="text-xs text-slate-400">{t("physicalTab.assessmentType")}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    card.isNormal
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {card.isNormal ? t("physicalTab.normal") : t("physicalTab.abnormal")}
                </span>
              </div>

              <div className="mt-4 flex items-start gap-2">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">{t("physicalTab.findings")}</p>
                  <p className="whitespace-pre-wrap break-words text-sm font-medium text-gray-700">
                    {card.findings}
                  </p>
                </div>
              </div>

              {!card.isNormal && card.abnormalFindings && (
                <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50/60 p-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-red-500">
                      {t("physicalTab.abnormalFindings")}
                    </p>
                    <p className="whitespace-pre-wrap break-words text-sm font-medium text-red-700">
                      {card.abnormalFindings}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}