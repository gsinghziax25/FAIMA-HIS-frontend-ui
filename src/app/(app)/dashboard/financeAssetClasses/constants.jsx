import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("finance")
export const getAssetClassForm = (isEditMode, loadAccountOptions, t) => [
  { name: "code", label: t("financeAssetClasses.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeAssetClasses.form.name"), type: "text", required: true, gridCols: 1 },
  { name: "defaultUsefulLifeMonths", label: t("financeAssetClasses.form.usefulLife"), type: "float", required: true, gridCols: 1, min: 1 },
  { name: "assetAccountId", label: t("financeAssetClasses.form.assetAccount"), type: "asyncSelect", required: true, gridCols: 1, loadOptions: loadAccountOptions },
  { name: "accumulatedDepreciationAccountId", label: t("financeAssetClasses.form.accumDepAccount"), type: "asyncSelect", required: true, gridCols: 1, loadOptions: loadAccountOptions },
  { name: "depreciationExpenseAccountId", label: t("financeAssetClasses.form.depExpenseAccount"), type: "asyncSelect", required: true, gridCols: 1, loadOptions: loadAccountOptions },
  { name: "gainOnDisposalAccountId", label: t("financeAssetClasses.form.gainAccount"), type: "asyncSelect", gridCols: 1, loadOptions: loadAccountOptions },
  { name: "lossOnDisposalAccountId", label: t("financeAssetClasses.form.lossAccount"), type: "asyncSelect", gridCols: 1, loadOptions: loadAccountOptions },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeAssetClasses.form.active"),
          type: "radio",
          options: [
            { label: t("financeAssetClasses.status.active"), value: "1" },
            { label: t("financeAssetClasses.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getAssetClassesTable = (router, t) => [
  { header: t("financeAssetClasses.columns.code"), accessor: "code", sortable: true, columnSearchable: true },
  { header: t("financeAssetClasses.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  { header: t("financeAssetClasses.columns.usefulLife"), accessor: "defaultUsefulLifeMonths", sortable: true },
  { header: t("financeAssetClasses.columns.assetAccount"), accessor: "assetAccountName", columnSearchable: true },
  { header: t("financeAssetClasses.columns.accumDepAccount"), accessor: "accumulatedDepreciationAccountName", columnSearchable: true },
  { header: t("financeAssetClasses.columns.depExpenseAccount"), accessor: "depreciationExpenseAccountName", columnSearchable: true },
  {
    header: t("financeAssetClasses.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeAssetClasses.status.active") : t("financeAssetClasses.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeAssetClasses.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeAssetClasses/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
