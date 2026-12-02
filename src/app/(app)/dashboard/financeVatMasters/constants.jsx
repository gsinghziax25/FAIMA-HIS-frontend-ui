import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("finance")
export const getVatMasterForm = (isEditMode, accountOptions = [], t) => [
  { name: "code", label: t("financeVatMasters.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeVatMasters.form.name"), type: "text", required: true, gridCols: 1 },
  { name: "rate", label: t("financeVatMasters.form.rate"), type: "number", required: true, gridCols: 1, step: "0.01" },
  // Both optional: a code used only for sales needn't nominate an input account it will never
  // post to. A tax line can only be tagged with this code if it posts to one of these two, so
  // leaving both blank means the code can't be used on a voucher at all.
  {
    name: "inputVatAccountId",
    label: t("financeVatMasters.form.inputAccount"),
    type: "select",
    gridCols: 1,
    options: accountOptions,
  },
  {
    name: "outputVatAccountId",
    label: t("financeVatMasters.form.outputAccount"),
    type: "select",
    gridCols: 1,
    options: accountOptions,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeVatMasters.form.active"),
          type: "radio",
          options: [
            { label: t("financeVatMasters.status.active"), value: "1" },
            { label: t("financeVatMasters.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getVatMastersTable = (router, t) => [
  { header: t("financeVatMasters.columns.code"), accessor: "code", sortable: true, columnSearchable: true },
  { header: t("financeVatMasters.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  { header: t("financeVatMasters.columns.rate"), accessor: "rate" },
  {
    header: t("financeVatMasters.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeVatMasters.status.active") : t("financeVatMasters.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeVatMasters.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeVatMasters/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
