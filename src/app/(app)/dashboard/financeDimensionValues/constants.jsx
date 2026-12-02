import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getDimensionValueForm = (isEditMode, t, { dimensionTypeOptions = [] } = {}) => [
  { name: "dimensionTypeId", label: t("financeDimensionValues.form.dimensionType"), type: "select", required: true, gridCols: 1, disabled: isEditMode, options: dimensionTypeOptions },
  { name: "code", label: t("financeDimensionValues.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeDimensionValues.form.name"), type: "text", required: true, gridCols: 1 },
  ...(isEditMode
    ? [{ name: "isActive", label: t("financeDimensionValues.form.active"), type: "radio", options: [{ label: t("financeDimensionValues.status.active"), value: "1" }, { label: t("financeDimensionValues.status.inactive"), value: "0" }], gridCols: 1 }]
    : []),
];

// `t` = useT("finance")
export const getDimensionValuesTable = (router, t) => [
  { header: t("financeDimensionValues.columns.dimensionType"), accessor: "dimensionTypeName", sortable: true, columnSearchable: true },
  { header: t("financeDimensionValues.columns.code"), accessor: "code", sortable: true, columnSearchable: true, render: (row) => <bdi>{row.code}</bdi> },
  { header: t("financeDimensionValues.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  {
    header: t("financeDimensionValues.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeDimensionValues.status.active") : t("financeDimensionValues.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeDimensionValues.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeDimensionValues/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
