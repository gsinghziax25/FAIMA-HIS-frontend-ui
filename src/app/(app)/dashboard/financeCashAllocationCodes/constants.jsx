import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getCashAllocationCodeForm = (isEditMode, t) => [
  { name: "code", label: t("financeCashAllocationCodes.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeCashAllocationCodes.form.name"), type: "text", required: true, gridCols: 1 },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeCashAllocationCodes.form.active"),
          type: "radio",
          options: [
            { label: t("financeCashAllocationCodes.status.active"), value: "1" },
            { label: t("financeCashAllocationCodes.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

// `t` = useT("finance")
export const getCashAllocationCodesTable = (router, t) => [
  { header: t("financeCashAllocationCodes.columns.code"), accessor: "code", sortable: true, columnSearchable: true, render: (row) => <bdi>{row.code}</bdi> },
  { header: t("financeCashAllocationCodes.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  {
    header: t("financeCashAllocationCodes.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeCashAllocationCodes.status.active") : t("financeCashAllocationCodes.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeCashAllocationCodes.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeCashAllocationCodes/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
