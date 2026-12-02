import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

export const SOURCE_MODULE_OPTIONS = [
  { label: "Invoice", value: "Invoice" },
  { label: "Invoice Return", value: "InvoiceReturn" },
  { label: "Purchase Order", value: "PurchaseOrder" },
  { label: "Purchase Return", value: "PurchaseReturn" },
];

export const DRCR_OPTIONS = [
  { label: "Debit", value: "Dr" },
  { label: "Credit", value: "Cr" },
];

// Display label for a source-module value; the English value is what the API stores.
const sourceModuleLabel = (t, value) =>
  value ? t(`financePostingRules.sourceModule.${keySlug(value)}`, { defaultValue: value }) : "";

// `t` = useT("finance")
export const getPostingRuleForm = (isEditMode, t, { accountOptions = [] } = {}) => [
  {
    name: "sourceModule",
    label: t("financePostingRules.form.sourceModule"),
    type: "select",
    required: true,
    gridCols: 1,
    options: SOURCE_MODULE_OPTIONS.map((o) => ({ ...o, label: sourceModuleLabel(t, o.value) })),
    disabled: isEditMode,
  },
  { name: "lineRole", label: t("financePostingRules.form.lineRole"), type: "text", required: true, gridCols: 1, disabled: isEditMode, placeholder: t("financePostingRules.form.lineRolePlaceholder") },
  {
    name: "drCr",
    label: t("financePostingRules.form.drCr"),
    type: "select",
    required: true,
    gridCols: 1,
    options: DRCR_OPTIONS.map((o) => ({ ...o, label: t(`financePostingRules.drCrOptions.${keySlug(o.value)}`, { defaultValue: o.label }) })),
  },
  { name: "accountId", label: t("financePostingRules.form.glAccount"), type: "select", required: true, gridCols: 1, options: accountOptions },
  ...(isEditMode
    ? [{ name: "isActive", label: t("financePostingRules.form.active"), type: "radio", options: [{ label: t("financePostingRules.status.active"), value: "1" }, { label: t("financePostingRules.status.inactive"), value: "0" }], gridCols: 1 }]
    : []),
];

export const getPostingRulesTable = (router, t) => [
  {
    header: t("financePostingRules.columns.sourceModule"),
    accessor: "sourceModule",
    sortable: true,
    columnSearchable: true,
    render: (row) => sourceModuleLabel(t, row.sourceModule),
  },
  { header: t("financePostingRules.columns.lineRole"), accessor: "lineRole", sortable: true, columnSearchable: true },
  {
    header: t("financePostingRules.columns.drCr"),
    accessor: "drCr",
    render: (row) => (row.drCr ? t(`financePostingRules.drCrShort.${keySlug(row.drCr)}`, { defaultValue: row.drCr }) : ""),
  },
  {
    header: t("financePostingRules.columns.glAccount"),
    accessor: "accountCode",
    render: (row) => `${row.accountCode} - ${row.accountName}`,
  },
  {
    header: t("financePostingRules.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financePostingRules.status.active") : t("financePostingRules.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financePostingRules.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financePostingRules/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
