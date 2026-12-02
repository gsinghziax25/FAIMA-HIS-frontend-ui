import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getCostCentreForm = (isEditMode, t) => [
  { name: "code", label: t("financeCostCentres.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeCostCentres.form.name"), type: "text", required: true, gridCols: 1 },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeCostCentres.form.active"),
          type: "radio",
          options: [
            { label: t("financeCostCentres.status.active"), value: "1" },
            { label: t("financeCostCentres.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

// `t` = useT("finance")
export const getCostCentresTable = (router, t) => [
  { header: t("financeCostCentres.columns.code"), accessor: "code", sortable: true, columnSearchable: true, render: (row) => <bdi>{row.code}</bdi> },
  { header: t("financeCostCentres.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  {
    header: t("financeCostCentres.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeCostCentres.status.active") : t("financeCostCentres.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeCostCentres.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeCostCentres/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
