import { Button } from "@/components/ui/button";
import { dateLocale } from "@/lib/i18n/format";
import { FiEdit, FiEye } from "react-icons/fi";

// Same output as utils/helpers formatDate (IST, zoneless timestamps are UTC), but locale-aware.
const formatDateTime = (date, lang) => {
  if (!date) return "-";
  const normalizedDate = date.endsWith("Z") ? date : `${date}Z`;
  return new Date(normalizedDate).toLocaleString(dateLocale(lang), {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

// `t` = useT("access"), `lang` = current UI language
export const getApprovalMatrixColumns = (router, t, lang) => [
  {
    header: t("workflow.common.tableName"),
    accessor: "tableName",
    sortable: true,
  },

  {
    header: t("workflow.matrix.columns.level"),
    accessor: "levelNo",
    render: (row) => (
      <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-sm">
        {t("workflow.matrix.columns.levelValue", {
          level: row.levelNo,
        })}
      </span>
    ),
  },

  {
    header: t("workflow.common.role"),
    accessor: "roleName",
  },

  {
    header: t("workflow.common.user"),
    accessor: "userName",
  },

  {
    header: t("workflow.common.createdOn"),
    accessor: "createdOn",
    render: (row) =>
      row.createdOn ? <bdi>{formatDateTime(row.createdOn, lang)}</bdi> : "-",
  },

  {
    header: t("workflow.common.status"),
    accessor: "status",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "success" : "inActive"}
        className={row.isActive ? "text-green-500" : "text-red-500"}
      >
        ●{" "}
        {row.isActive
          ? t("workflow.common.active")
          : t("workflow.common.inactive")}
      </Button>
    ),
  },

  {
    header: t("common.actions"),
    accessor: "actions",
    render: (row) => (
      <Button
        size="sm"
        variant="outline"
        onClick={() => router.push(`/dashboard/dataApprovalMatrixMaster/create?id=${row.id}`)}
        title={t("common.edit")}
        aria-label={t("common.edit")}
      >
        <FiEdit className="w-4 h-4" />
      </Button>
    ),
  },
];
