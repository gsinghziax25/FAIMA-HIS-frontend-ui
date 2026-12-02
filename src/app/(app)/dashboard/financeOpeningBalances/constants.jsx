import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("finance")
export const getOpeningBalancesTable = (router, t) => [
  {
    header: t("financeOpeningBalances.columns.account"),
    accessor: "accountCode",
    columnSearchable: true,
    render: (row) => (
      <div className="text-sm leading-5">
        <bdi>{row?.accountCode}</bdi> - {row?.accountName}
      </div>
    ),
  },
  {
    header: t("financeOpeningBalances.columns.period"),
    accessor: "accountingPeriodCode",
    render: (row) => <div className="text-sm leading-5"><bdi>{row?.accountingPeriodCode}</bdi></div>,
  },
  {
    header: t("financeOpeningBalances.columns.amount"),
    accessor: "amount",
    render: (row) => {
      const value = Number(row?.amount || 0);
      const formatted = Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return (
        <div className="text-sm leading-5 tabular-nums">
          <bdi>{formatted}</bdi> {value < 0 ? t("financeOpeningBalances.drCr.cr") : t("financeOpeningBalances.drCr.dr")}
        </div>
      );
    },
  },
  {
    header: t("financeOpeningBalances.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeOpeningBalances.status.active") : t("financeOpeningBalances.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeOpeningBalances.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          title={t("common.edit")}
          aria-label={t("common.edit")}
          onClick={() => router.push(`/dashboard/financeOpeningBalances/create?id=${row.id}`)}
          className="cursor-pointer transition hover:scale-110"
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
