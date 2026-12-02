import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("finance")
export const getApprovalRouteForm = (isEditMode, t, { dayBookTypeOptions = [], userOptions = [] } = {}) => [
  { name: "dayBookTypeId", label: t("financeApprovalRoutes.form.dayBookType"), type: "select", required: true, gridCols: 2, options: dayBookTypeOptions, disabled: isEditMode },
  { name: "sequenceNo", label: t("financeApprovalRoutes.form.sequenceNo"), type: "number", required: true, gridCols: 1, min: 1 },
  { name: "approverUserId", label: t("financeApprovalRoutes.form.approver"), type: "select", required: true, gridCols: 2, options: userOptions },
  { name: "ceilingAmount", label: t("financeApprovalRoutes.form.ceilingAmount"), type: "float", required: true, gridCols: 1, min: 0 },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeApprovalRoutes.form.active"),
          type: "radio",
          options: [
            { label: t("financeApprovalRoutes.status.active"), value: "1" },
            { label: t("financeApprovalRoutes.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getApprovalRoutesTable = (router, t) => [
  { header: t("financeApprovalRoutes.columns.dayBookType"), accessor: "dayBookTypeCode", sortable: true, columnSearchable: true, render: (row) => `${row.dayBookTypeCode} - ${row.dayBookTypeName}` },
  { header: t("financeApprovalRoutes.columns.sequence"), accessor: "sequenceNo", sortable: true },
  { header: t("financeApprovalRoutes.columns.ceilingAmount"), accessor: "ceilingAmount", render: (row) => <bdi>{Number(row.ceilingAmount).toLocaleString("en-US")}</bdi> },
  {
    header: t("financeApprovalRoutes.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeApprovalRoutes.status.active") : t("financeApprovalRoutes.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeApprovalRoutes.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeApprovalRoutes/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
