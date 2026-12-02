import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getTdsMasterForm = (isEditMode, t) => [
  { name: "code", label: t("financeTdsMasters.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeTdsMasters.form.name"), type: "text", required: true, gridCols: 1 },
  { name: "rate", label: t("financeTdsMasters.form.rate"), type: "number", required: true, gridCols: 1, step: "0.01" },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeTdsMasters.form.active"),
          type: "radio",
          options: [
            { label: t("financeTdsMasters.status.active"), value: "1" },
            { label: t("financeTdsMasters.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

// `t` = useT("finance")
export const getTdsMastersTable = (router, t) => [
  { header: t("financeTdsMasters.columns.code"), accessor: "code", sortable: true, columnSearchable: true, render: (row) => <bdi>{row.code}</bdi> },
  { header: t("financeTdsMasters.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  { header: t("financeTdsMasters.columns.rate"), accessor: "rate", render: (row) => <bdi>{row.rate}</bdi> },
  {
    header: t("financeTdsMasters.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeTdsMasters.status.active") : t("financeTdsMasters.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeTdsMasters.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeTdsMasters/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
