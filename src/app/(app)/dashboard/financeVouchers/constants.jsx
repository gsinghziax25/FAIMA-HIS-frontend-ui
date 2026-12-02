import { Button } from "@/components/ui/button";
import { FiEye } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale } from "@/lib/i18n/format";

const STATUS_VARIANT = {
  Draft: "outline",
  Submitted: "primary",
  Approved: "primary",
  Posted: "primary",
  Returned: "dangerOutline",
  Cancelled: "dangerOutline",
};

// `t` = useT("finance"). Status values are sent to / compared with the API, so only the label is translated.
const statusLabel = (t, status) =>
  t(`financeVouchersB.status.${keySlug(status)}`, { defaultValue: status });

export const StatusBadge = ({ status }) => {
  const t = useT("finance");
  return (
    <Button size="sm" variant={STATUS_VARIANT[status] || "outline"}>
      {statusLabel(t, status)}
    </Button>
  );
};

// `t` = useT("finance"), `lang` = i18n language (for the date column)
export const getVouchersTable = (router, t, lang) => [
  { header: t("financeVouchersB.columns.controlNo"), accessor: "controlNumber", sortable: true, columnSearchable: true, render: (row) => <bdi>{row.controlNumber}</bdi> },
  { header: t("financeVouchersB.columns.voucherNo"), accessor: "voucherNumber", render: (row) => (row.voucherNumber ? <bdi>{row.voucherNumber}</bdi> : "—") },
  { header: t("financeVouchersB.columns.dayBook"), accessor: "dayBookTypeCode", columnSearchable: true, render: (row) => `${row.dayBookTypeCode} - ${row.dayBookTypeName}` },
  { header: t("financeVouchersB.columns.date"), accessor: "voucherDate", render: (row) => new Date(row.voucherDate).toLocaleDateString(dateLocale(lang)) },
  { header: t("financeVouchersB.columns.narration"), accessor: "narration" },
  { header: t("financeVouchersB.columns.amount"), accessor: "amount", render: (row) => <bdi>{Number(row.amount).toLocaleString("en-US")}</bdi> },
  {
    header: t("financeVouchersB.columns.source"),
    accessor: "sourceModule",
    render: (row) =>
      row.sourceModule ? (
        <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2 py-1 rounded">
          {t("financeVouchersB.source.auto")} — {row.sourceModule}
        </span>
      ) : (
        <span className="text-xs text-gray-400">{t("financeVouchersB.source.manual")}</span>
      ),
  },
  {
    header: t("financeVouchersB.columns.status"),
    accessor: "status",
    columnSearchable: true,
    exactSearch: true,
    filterType: "select",
    filterOptions: Object.keys(STATUS_VARIANT).map((s) => ({ label: statusLabel(t, s), value: s })),
    render: (row) => <StatusBadge status={row.status} />,
  },
  {
    header: t("financeVouchersB.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.view")}
        aria-label={t("common.view")}
        onClick={() => router.push(`/dashboard/financeVouchers/${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEye className="w-5 h-5" />
      </button>
    ),
  },
];
