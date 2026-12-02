import { Button } from "@/components/ui/button";
import { FiEye } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const STATUS_VARIANT = {
  Draft: "outline",
  Approved: "primary",
};

export const StatusBadge = ({ status }) => {
  const t = useT("finance");
  return (
    <Button size="sm" variant={STATUS_VARIANT[status] || "outline"}>
      {t(`financeBudgets.status.${keySlug(status)}`, { defaultValue: status })}
    </Button>
  );
};

// Western digits in both languages (amounts are cross-checked against ledgers).
const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// `t` = useT("finance")
export const getBudgetsTable = (router, t) => {
  // Filter values are sent to the API / matched exactly, so only the label is translated.
  const statusOptions = Object.keys(STATUS_VARIANT).map((s) => ({
    label: t(`financeBudgets.status.${keySlug(s)}`, { defaultValue: s }),
    value: s,
  }));

  return [
    { header: t("financeBudgets.columns.account"), accessor: "accountCode", columnSearchable: true, render: (row) => <bdi>{`${row.accountCode} - ${row.accountName}`}</bdi> },
    { header: t("financeBudgets.columns.accountingPeriod"), accessor: "accountingPeriodCode", columnSearchable: true, render: (row) => <bdi>{`${row.accountingPeriodCode} - ${row.accountingPeriodName}`}</bdi> },
    { header: t("financeBudgets.columns.annualAmount"), accessor: "annualAmount", render: (row) => <bdi>{formatAmount(row.annualAmount)}</bdi> },
    {
      header: t("financeBudgets.columns.status"),
      accessor: "status",
      columnSearchable: true,
      exactSearch: true,
      filterType: "select",
      filterOptions: statusOptions,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: t("financeBudgets.columns.action"),
      accessor: "action",
      render: (row) => (
        <button
          title={t("common.view")}
          onClick={() => router.push(`/dashboard/financeBudgets/${row.id}`)}
          className="cursor-pointer transition hover:scale-110"
        >
          <FiEye className="w-5 h-5" />
        </button>
      ),
    },
  ];
};
