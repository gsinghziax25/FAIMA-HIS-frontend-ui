import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("finance")
export const getUnitOfMeasureForm = (isEditMode, t) => [
  { name: "code", label: t("financeUnitOfMeasures.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeUnitOfMeasures.form.name"), type: "text", required: true, gridCols: 1 },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeUnitOfMeasures.form.active"),
          type: "radio",
          options: [
            { label: t("financeUnitOfMeasures.status.active"), value: "1" },
            { label: t("financeUnitOfMeasures.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getUnitOfMeasuresTable = (router, t) => [
  { header: t("financeUnitOfMeasures.columns.code"), accessor: "code", sortable: true, columnSearchable: true },
  { header: t("financeUnitOfMeasures.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  {
    header: t("financeUnitOfMeasures.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeUnitOfMeasures.status.active") : t("financeUnitOfMeasures.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeUnitOfMeasures.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeUnitOfMeasures/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
