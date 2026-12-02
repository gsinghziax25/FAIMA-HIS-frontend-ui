import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getAnalysisCodeForm = (isEditMode, t) => [
  { name: "code", label: t("financeAnalysisCodes.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeAnalysisCodes.form.name"), type: "text", required: true, gridCols: 1 },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeAnalysisCodes.form.active"),
          type: "radio",
          options: [
            { label: t("financeAnalysisCodes.status.active"), value: "1" },
            { label: t("financeAnalysisCodes.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

// `t` = useT("finance")
export const getAnalysisCodesTable = (router, t) => [
  { header: t("financeAnalysisCodes.columns.code"), accessor: "code", sortable: true, columnSearchable: true, render: (row) => <bdi>{row.code}</bdi> },
  { header: t("financeAnalysisCodes.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  {
    header: t("financeAnalysisCodes.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeAnalysisCodes.status.active") : t("financeAnalysisCodes.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeAnalysisCodes.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeAnalysisCodes/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
