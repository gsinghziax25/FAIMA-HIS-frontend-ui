import { Button } from "@/components/ui/button";
import { FiEye } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale } from "@/lib/i18n/format";

const STATUS_VARIANT = {
  Active: "primary",
  FullyDepreciated: "outline",
  Disposed: "dangerOutline",
};

// Status values are sent to / compared with the API — only the label is translated.
const statusLabel = (t, status) => t(`financeFixedAssets.status.${keySlug(status)}`, { defaultValue: status });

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
export const getFixedAssetForm = (isEditMode, assetClassOptions, costCentreOptions = [], t) => [
  { name: "name", label: t("financeFixedAssets.form.name"), type: "text", required: true, gridCols: 1 },
  ...(isEditMode ? [] : [{ name: "assetClassId", label: t("financeFixedAssets.form.assetClass"), type: "select", required: true, gridCols: 1, options: assetClassOptions }]),
  // Optional, but set here rather than at depreciation time — every voucher this asset later
  // generates inherits it, so departmental cost reporting needs no per-run re-keying.
  { name: "costCentreId", label: t("financeFixedAssets.form.costCentre"), type: "select", gridCols: 1, options: costCentreOptions },
  { name: "purchaseDate", label: t("financeFixedAssets.form.purchaseDate"), type: "date", required: true, gridCols: 1, disabled: isEditMode },
  { name: "capitalizationDate", label: t("financeFixedAssets.form.capitalizationDate"), type: "date", required: true, gridCols: 1 },
  { name: "cost", label: t("financeFixedAssets.form.cost"), type: "float", required: true, gridCols: 1, min: 0.01, disabled: isEditMode },
  { name: "residualValue", label: t("financeFixedAssets.form.residualValue"), type: "float", required: true, gridCols: 1, min: 0 },
  { name: "usefulLifeMonths", label: t("financeFixedAssets.form.usefulLifeMonths"), type: "float", required: isEditMode, gridCols: 1, min: 1 },
];

// `t` = useT("finance"), `lang` = current UI language
export const getFixedAssetsTable = (router, t, lang) => [
  { header: t("financeFixedAssets.columns.code"), accessor: "code", sortable: true, columnSearchable: true },
  { header: t("financeFixedAssets.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  { header: t("financeFixedAssets.columns.assetClass"), accessor: "assetClassName", columnSearchable: true },
  { header: t("financeFixedAssets.columns.costCentre"), accessor: "costCentreName", columnSearchable: true, render: (row) => row.costCentreName || "—" },
  { header: t("financeFixedAssets.columns.capitalizationDate"), accessor: "capitalizationDate", render: (row) => <bdi>{new Date(row.capitalizationDate).toLocaleDateString(dateLocale(lang))}</bdi> },
  { header: t("financeFixedAssets.columns.cost"), accessor: "cost", render: (row) => <bdi>{formatAmount(row.cost)}</bdi> },
  { header: t("financeFixedAssets.columns.accumulatedDepreciation"), accessor: "accumulatedDepreciation", render: (row) => <bdi>{formatAmount(row.accumulatedDepreciation)}</bdi> },
  { header: t("financeFixedAssets.columns.netBookValue"), accessor: "netBookValue", render: (row) => <bdi>{formatAmount(row.netBookValue)}</bdi> },
  {
    header: t("financeFixedAssets.columns.status"),
    accessor: "status",
    columnSearchable: true,
    exactSearch: true,
    filterType: "select",
    filterOptions: Object.keys(STATUS_VARIANT).map((s) => ({ label: statusLabel(t, s), value: s })),
    render: (row) => <StatusBadge status={row.status} />,
  },
  {
    header: t("financeFixedAssets.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.view")}
        onClick={() => router.push(`/dashboard/financeFixedAssets/${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEye className="w-5 h-5" />
      </button>
    ),
  },
];
