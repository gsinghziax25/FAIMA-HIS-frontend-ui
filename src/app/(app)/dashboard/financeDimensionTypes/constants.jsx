import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const IS_EXTERNAL_OPTIONS = [
  { label: "Finance-owned (value list maintained here)", value: "0" },
  { label: "External (value supplied by the source module at posting time)", value: "1" },
];

export const SUPPORTS_SPLIT_OPTIONS = [
  { label: "Single value per line", value: "0" },
  { label: "Splittable across multiple values on one line", value: "1" },
];

// `t` = useT("finance")
export const getDimensionTypeForm = (isEditMode, t) => [
  { name: "code", label: t("financeDimensionTypes.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode, placeholder: t("financeDimensionTypes.form.codePlaceholder") },
  { name: "name", label: t("financeDimensionTypes.form.name"), type: "text", required: true, gridCols: 1 },
  {
    name: "isExternal",
    label: t("financeDimensionTypes.form.valueSource"),
    type: "radio",
    required: true,
    gridCols: 2,
    disabled: isEditMode,
    options: IS_EXTERNAL_OPTIONS.map((o) => ({ ...o, label: t(`financeDimensionTypes.valueSourceOptions.v${o.value}`, { defaultValue: o.label }) })),
  },
  {
    name: "supportsSplit",
    label: t("financeDimensionTypes.form.splitBehaviour"),
    type: "radio",
    required: true,
    gridCols: 2,
    options: SUPPORTS_SPLIT_OPTIONS.map((o) => ({ ...o, label: t(`financeDimensionTypes.splitOptions.v${o.value}`, { defaultValue: o.label }) })),
  },
  { name: "sourceModule", label: t("financeDimensionTypes.form.sourceModule"), type: "text", gridCols: 1 },
  ...(isEditMode
    ? [{ name: "isActive", label: t("financeDimensionTypes.form.active"), type: "radio", options: [{ label: t("financeDimensionTypes.status.active"), value: "1" }, { label: t("financeDimensionTypes.status.inactive"), value: "0" }], gridCols: 1 }]
    : []),
];

export const getDimensionTypesTable = (router, t) => [
  { header: t("financeDimensionTypes.columns.code"), accessor: "code", sortable: true, columnSearchable: true },
  { header: t("financeDimensionTypes.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  {
    header: t("financeDimensionTypes.columns.valueSource"),
    accessor: "isExternal",
    render: (row) =>
      row.isExternal ? (
        <span className="text-amber-600 font-medium">
          {t("financeDimensionTypes.table.external", { source: row.sourceModule || t("financeDimensionTypes.table.sourceModuleFallback") })}
        </span>
      ) : (
        t("financeDimensionTypes.table.financeOwned")
      ),
  },
  {
    header: t("financeDimensionTypes.columns.split"),
    accessor: "supportsSplit",
    render: (row) => (row.supportsSplit ? t("financeDimensionTypes.table.splittable") : t("financeDimensionTypes.table.singleValue")),
  },
  {
    header: t("financeDimensionTypes.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeDimensionTypes.status.active") : t("financeDimensionTypes.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeDimensionTypes.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeDimensionTypes/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
