import { Button } from "@/components/ui/button";
import { useGetAllCreatedDiagnosisQuery } from "@/features/api/diagnosisApi";
import { usePostDiagnosisByDocMutation } from "@/features/api/opdWorkflowApi";
import { usePromoteDiagnosisToProblemMutation } from "@/features/api/patientProblemApi";
import { useMemo, useState } from "react";
import {
  buildCreatePayload,
  getCurrentUser,
} from "../../../../../../utils/buildPayloadMeta";
import {
  useGetOPDListDiagnosisQuery,
  useUpdateDiagnosisStatusMutation,
} from "@/features/api/opdMasterApi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useDiagnosisList } from "@/hooks/useAsyncOptions/useDiagnosisList";
import Select from "@/components/ui/Select";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// HL7 FHIR Condition.verificationStatus — how certain the diagnosis is.
// "Differential"/"Provisional"/"Confirmed" here are exactly what a paper
// chart calls Differential/Provisional/Final Diagnosis: one entry whose
// certainty changes over time, not three separate lists.
const VERIFICATION_STATUS_OPTIONS = [
  "Unconfirmed",
  "Provisional",
  "Differential",
  "Confirmed",
  "Refuted",
] as const;

// HL7 FHIR Condition.severity.
const SEVERITY_OPTIONS = ["Mild", "Moderate", "Severe"] as const;

const VERIFICATION_STATUS_STYLES: Record<string, string> = {
  Unconfirmed: "border-gray-200 bg-gray-50 text-gray-600",
  Provisional: "border-amber-200 bg-amber-50 text-amber-700",
  Differential: "border-blue-200 bg-blue-50 text-blue-700",
  Confirmed: "border-green-200 bg-green-50 text-green-700",
  Refuted: "border-red-200 bg-red-50 text-red-700",
};

interface DiagnosisOption {
  id: string;
  diagnosisId: string;
  code: string;
  description: string;
  type: string;
}

interface Diagnosis extends DiagnosisOption {
  addToProblemList: boolean;
  verificationStatus: string;
  severity: string;
  isPrimary: boolean;
}

const TrashIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" width="15" height="15">
    <path
      d="M6 4h8M4 6h12M7 6v9a1 1 0 001 1h4a1 1 0 001-1V6"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 9v4M11.5 9v4"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

export default function DiagnosisTab({ opVisitId, patientId }) {
  const t = useT("opd");
  const verificationLabel = (v: string) =>
    t(`dxTab.verification.${keySlug(v)}`, { defaultValue: v });
  const severityLabel = (v: string) =>
    t(`dxTab.severityLevels.${keySlug(v)}`, { defaultValue: v });
  const diagnosisList = useDiagnosisList();
  const [updateDiagnosisStatus] = useUpdateDiagnosisStatusMutation();

  const {
    data: diagnosisSavedList,
    isLoading: medicinesLoading,
    refetch: refetchDiagnosisSavedList,
  } = useGetOPDListDiagnosisQuery(
    { opVisitId },
    { skip: !opVisitId, refetchOnMountOrArgChange: true }
  );

  const handleVerificationChange = async (
    id: string,
    verificationStatus: string
  ) => {
    try {
      await updateDiagnosisStatus({ id, verificationStatus }).unwrap();
      await refetchDiagnosisSavedList();
    } catch (error) {
      handleApiError(
        error,
        t("dxTab.verificationUpdateFailed"),
        t("dxTab.verificationUpdateFailed")
      );
    }
  };

  const handleSeverityChange = async (id: string, severity: string) => {
    try {
      await updateDiagnosisStatus({ id, severity }).unwrap();
      await refetchDiagnosisSavedList();
    } catch (error) {
      handleApiError(
        error,
        t("dxTab.severityUpdateFailed"),
        t("dxTab.severityUpdateFailed")
      );
    }
  };

  const admissionsColumns = [
    // { header: "Code", accessor: "code" },
    {
      header: t("dxTab.cols.diagnosisName"),
      accessor: "diagnosisName",
      sortable: true,
    },
    {
      header: t("dxTab.cols.primary"),
      accessor: "isPrimary",
      render: (row: any) =>
        row.isPrimary ? (
          <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
            {t("dxTab.primary")}
          </span>
        ) : (
          <span className="text-xs text-gray-400">{t("dxTab.secondary")}</span>
        ),
    },
    {
      header: t("dxTab.cols.verification"),
      accessor: "verificationStatus",
      render: (row: any) => (
        <select
          value={row.verificationStatus || "Provisional"}
          onChange={(e) => handleVerificationChange(row.id, e.target.value)}
          className={`rounded-md border px-2 py-1 text-xs font-medium outline-none ${
            VERIFICATION_STATUS_STYLES[row.verificationStatus] ||
            VERIFICATION_STATUS_STYLES.Provisional
          }`}
        >
          {VERIFICATION_STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {verificationLabel(option)}
            </option>
          ))}
        </select>
      ),
    },
    {
      header: t("dxTab.cols.severity"),
      accessor: "severity",
      render: (row: any) => (
        <select
          value={row.severity || ""}
          onChange={(e) => handleSeverityChange(row.id, e.target.value)}
          className="rounded-md border border-gray-200 px-2 py-1 text-xs font-medium text-gray-700 outline-none"
        >
          <option value="">-</option>
          {SEVERITY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {severityLabel(option)}
            </option>
          ))}
        </select>
      ),
    },
  ];

  const tableData = (diagnosisSavedList ?? []).map((item: any) => ({
    id: item.id,
    code: item.code,
    diagnosisName: item?.diagnosisType,
    isPrimary: item?.isPrimary,
    verificationStatus: item?.verificationStatus,
    severity: item?.severity,
  }));

  const [postDiagnosisByDoc, { isLoading: isSavingDiagnosis }] =
    usePostDiagnosisByDocMutation();
  const [promoteDiagnosisToProblem] = usePromoteDiagnosisToProblemMutation();

  const { data: diagnosisData } = useGetAllCreatedDiagnosisQuery(undefined);

  const createdDiagnosisList = useMemo(
    () => diagnosisData?.data ?? [],
    [diagnosisData]
  );
  const diagnosisTypeById = useMemo(
    () =>
      (createdDiagnosisList as any[]).reduce(
        (acc: Record<string, string>, item) => {
          if (item?.diagnosisId) {
            acc[String(item.diagnosisId)] = item?.diagnosisType || "";
          }
          return acc;
        },
        {} as Record<string, string>
      ),
    [createdDiagnosisList]
  );
  const diagnosisTypes = useMemo(
    () =>
      Array.from(
        new Set(
          createdDiagnosisList
            .map((item) => item?.diagnosisType)
            .filter(Boolean)
        )
      ),
    [createdDiagnosisList]
  );

  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);

  const addDiagnosisToList = (item: DiagnosisOption) => {
    setDiagnoses((prev) => [
      ...prev,
      {
        id: `${item.id}-${Date.now()}`,
        diagnosisId: item.diagnosisId,
        code: item.code,
        description: item.description,
        type: item.type,
        addToProblemList: false,
        isPrimary: prev.length === 0,
        verificationStatus: "Provisional",
        severity: "",
      },
    ]);
  };

  const removeDiagnosis = (id: string) => {
    setDiagnoses((prev) => prev.filter((d) => d.id !== id));
  };

  const toggleAddToProblemList = (id: string) => {
    setDiagnoses((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, addToProblemList: !d.addToProblemList } : d
      )
    );
  };

  const updateDiagnosisField = <K extends "verificationStatus" | "severity">(
    id: string,
    field: K,
    value: string
  ) => {
    setDiagnoses((prev) =>
      prev.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  const togglePrimary = (id: string) => {
    setDiagnoses((prev) => prev.map((d) => ({ ...d, isPrimary: d.id === id })));
  };
  const handleSaveDiagnosis = async () => {
    if (diagnoses.length === 0) {
      return;
    }

    try {
      for (const diagnosis of diagnoses) {
        const payload = buildCreatePayload({
          diagnosisId: diagnosis.diagnosisId,
          opVisitId: opVisitId,
          diagnosisType: diagnosis.description,
          isPrimary: diagnosis.isPrimary,
          verificationStatus: diagnosis.verificationStatus,
          clinicalStatus: "Active",
          severity: diagnosis.severity || null,
        });
        await postDiagnosisByDoc(payload).unwrap();
      }

      if (opVisitId) {
        await refetchDiagnosisSavedList();
      }

      // Promote checked diagnoses onto the patient's longitudinal Problem List — a
      // separate action from saving the visit diagnosis above, so one failing here
      // doesn't roll back the diagnoses that already saved.
      const toPromote = diagnoses.filter((d) => d.addToProblemList);
      if (toPromote.length > 0 && patientId) {
        const currentUser = getCurrentUser();
        for (const diagnosis of toPromote) {
          try {
            await promoteDiagnosisToProblem({
              patientId,
              diagnosisId: diagnosis.diagnosisId,
              sourceOPVisitId: opVisitId,
              recordedBy: currentUser?.id,
              verificationStatus: diagnosis.verificationStatus,
              severity: diagnosis.severity || null,
            }).unwrap();
          } catch (promoteError) {
            handleApiError(
              promoteError,
              t("dxTab.problemListFailed", { name: diagnosis.description }),
              t("dxTab.problemListFailed", { name: diagnosis.description })
            );
          }
        }
      }

      setDiagnoses([]);
      handleApiSuccess(t("dxTab.saved"));
    } catch (error) {
      handleApiError(error, t("dxTab.saveFailed"), t("dxTab.saveFailed"));
    }
  };

  return (
    <div className="w-full space-y-3 px-4 mb-4">
      {/* Section Heading */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          {t("dxTab.title")}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {t("dxTab.subtitle")}
        </p>
      </div>

      {/* Diagnosis Selection */}
      <div className="space-y-2">
        <Select
          loadOptions={diagnosisList}
          getOptionLabel={(option) =>
            option?.name
              ? `${option?.icdCode ? `${option.icdCode} - ` : ""}${option.name}`
              : ""
          }
          getOptionValue={(option) => option?.id}
          value=""
          onChange={(selectedValue, raw) => {
            if (!raw) return;

            const diagnosisOption: DiagnosisOption = {
              id: String(raw.id),
              diagnosisId: String(raw.id),
              code: raw.icdCode || raw.diagnosisCode || "",
              description: raw.name || raw.diagnosisName || "",
              type:
                diagnosisTypeById[String(raw.id)] || diagnosisTypes[0] || "",
            };

            addDiagnosisToList(diagnosisOption);
          }}
          placeholder={t("dxTab.selectPlaceholder")}
          searchPlaceholder={t("dxTab.searchPlaceholder")}
        />
      </div>

      {/* Diagnosis Rows */}
      <div className="space-y-2">
        {diagnoses.map((diagnosis) => (
          <div
            key={diagnosis.id}
            className="border border-gray-200 rounded-lg px-3.5 py-2.5 bg-white space-y-2"
          >
            <div className="flex items-center gap-3 min-h-7">
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-2 py-1 font-mono shrink-0 tracking-wide">
                {diagnosis.code}
              </span>
              <span className="text-sm text-gray-800 flex-1">
                {diagnosis.description}
              </span>

              <label className="flex items-center gap-1.5 text-xs text-gray-600 shrink-0 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={diagnosis.addToProblemList}
                  onChange={() => toggleAddToProblemList(diagnosis.id)}
                  className="cursor-pointer"
                />
                {t("dxTab.addToProblemList")}
              </label>

              <button
                onClick={() => removeDiagnosis(diagnosis.id)}
                className="flex items-center justify-center w-7 h-7 rounded text-gray-400 hover:text-red-400 hover:bg-red-50 transition-colors shrink-0"
                title={t("dxTab.removeTooltip")}
              >
                <TrashIcon />
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap ps-1">
              <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer select-none">
                <input
                  type="radio"
                  name="primary-diagnosis"
                  checked={diagnosis.isPrimary}
                  onChange={() => togglePrimary(diagnosis.id)}
                  className="cursor-pointer"
                />
                {t("dxTab.primary")}
              </label>

              <select
                value={diagnosis.verificationStatus}
                onChange={(e) =>
                  updateDiagnosisField(
                    diagnosis.id,
                    "verificationStatus",
                    e.target.value
                  )
                }
                className={`rounded-md border px-2 py-1 text-xs font-medium outline-none ${
                  VERIFICATION_STATUS_STYLES[diagnosis.verificationStatus] ||
                  VERIFICATION_STATUS_STYLES.Provisional
                }`}
              >
                {VERIFICATION_STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {verificationLabel(option)}
                  </option>
                ))}
              </select>

              <select
                value={diagnosis.severity}
                onChange={(e) =>
                  updateDiagnosisField(diagnosis.id, "severity", e.target.value)
                }
                className="rounded-md border border-gray-200 px-2 py-1 text-xs font-medium text-gray-700 outline-none"
              >
                <option value="">{t("dxTab.severityNone")}</option>
                {SEVERITY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {severityLabel(option)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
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
          onClick={handleSaveDiagnosis}
          disabled={isSavingDiagnosis}
        >
          {t("dxTab.saveDiagnosis")}
        </Button>
      </div>
      {/* Saved Diagnosis List */}
      <div className="mt-2 pt-2 border-t border-gray-100">
        <DataTable
          columns={admissionsColumns}
          data={tableData}
          height="22rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </div>
    </div>
  );
}
