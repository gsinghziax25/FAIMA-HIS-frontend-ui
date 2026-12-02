import { Button } from "@/components/ui/button";
import { formatDateForDisplay } from "@/utils/helpers";
import { FiEdit } from "react-icons/fi";

// `t` = useT("invoicing")
export const getFinancialForm = (isEditMode, t, form3Ref) => [
  {
    name: "yearName",
    label: t("financialCreation.form.yearName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "startDate",
    label: t("financialCreation.form.fromDate"),
    type: "date",
    required: true,
    gridCols: 1,
    max: () => form3Ref.current?.getValues()?.endDate || undefined,
  },
  {
    name: "endDate",
    label: t("financialCreation.form.toDate"),
    type: "date",
    required: true,
    gridCols: 1,
    min: () => form3Ref.current?.getValues()?.startDate || undefined,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financialCreation.form.active"),
          type: "radio",
          options: [
            { label: t("financialCreation.status.active"), value: "1" },
            { label: t("financialCreation.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
        {
          name: "isDeleted",
          label: t("financialCreation.form.delete"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getFinancialsTable = (router, t) => [
  {
    header: t("financialCreation.columns.financialName"),
    accessor: "financialName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.financialName}</div>
    ),
  },
  {
    header: t("financialCreation.columns.fromDate"),
    accessor: "fromDate",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        <bdi>{formatDateForDisplay(row?.fromDateRaw)}</bdi>
      </div>
    ),
  },
  {
    header: t("financialCreation.columns.toDate"),
    accessor: "toDate",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        <bdi>{formatDateForDisplay(row?.toDateRaw)}</bdi>
      </div>
    ),
  },
  {
    header: t("financialCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("financialCreation.status.active")
          : t("financialCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financialCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/financialCreation/create?financialId=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
          aria-label={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
