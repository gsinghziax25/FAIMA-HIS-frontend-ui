import { Button } from "@/components/ui/button";
import { FiEye } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const STATUS_VARIANT = {
  Draft: "outline",
  Approved: "primary",
};

// Status values (Draft/Approved) are sent to / compared with the API — only the label is translated.
const statusLabel = (t, status) => t(`financeTargets.status.${keySlug(status)}`, { defaultValue: status });

export const StatusBadge = ({ status }) => {
  const t = useT("finance");
  return (
    <Button size="sm" variant={STATUS_VARIANT[status] || "outline"}>
      {statusLabel(t, status)}
    </Button>
  );
};

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// `t` = useT("finance")
export const getTargetsTable = (router, t) => [
  { header: t("financeTargets.columns.account"), accessor: "accountCode", columnSearchable: true, render: (row) => `${row.accountCode} - ${row.accountName}` },
  { header: t("financeTargets.columns.accountingPeriod"), accessor: "accountingPeriodCode", columnSearchable: true, render: (row) => `${row.accountingPeriodCode} - ${row.accountingPeriodName}` },
  { header: t("financeTargets.columns.annualAmount"), accessor: "annualAmount", render: (row) => <bdi>{formatAmount(row.annualAmount)}</bdi> },
  { header: t("financeTargets.columns.annualQuantity"), accessor: "annualQuantity", render: (row) => <bdi>{formatAmount(row.annualQuantity)}</bdi> },
  {
    header: t("financeTargets.columns.status"),
    accessor: "status",
    columnSearchable: true,
    exactSearch: true,
    filterType: "select",
    filterOptions: Object.keys(STATUS_VARIANT).map((s) => ({ label: statusLabel(t, s), value: s })),
    render: (row) => <StatusBadge status={row.status} />,
  },
  {
    header: t("financeTargets.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.view")}
        onClick={() => router.push(`/dashboard/financeTargets/${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEye className="w-5 h-5" />
      </button>
    ),
  },
];
