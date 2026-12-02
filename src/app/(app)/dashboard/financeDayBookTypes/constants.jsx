import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

export const CATEGORY_OPTIONS = [
  { label: "Cash/Bank", value: "CashBank" },
  { label: "Purchase", value: "Purchase" },
  { label: "Sales", value: "Sales" },
  { label: "Journal", value: "Journal" },
  { label: "Credit Note", value: "CreditNote" },
  { label: "Debit Note", value: "DebitNote" },
];

export const NUMBERING_PATTERN_OPTIONS = [
  { label: "Manual", value: "Manual" },
  { label: "Daily", value: "Daily" },
  { label: "Monthly", value: "Monthly" },
  { label: "Period-wise", value: "PeriodWise" },
  { label: "Yearly", value: "Yearly" },
];

// Option values are sent to the API / compared in code — only the displayed label is translated.
const categoryLabel = (t, value, fallback) => t(`financeDayBookTypes.category.${keySlug(value)}`, { defaultValue: fallback ?? value });
const numberingLabel = (t, value, fallback) => t(`financeDayBookTypes.numbering.${keySlug(value)}`, { defaultValue: fallback ?? value });

// `t` = useT("finance")
export const getDayBookTypeForm = (isEditMode, t, { accountOptions = [] } = {}) => [
  { name: "code", label: t("financeDayBookTypes.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeDayBookTypes.form.name"), type: "text", required: true, gridCols: 1 },
  {
    name: "category",
    label: t("financeDayBookTypes.form.category"),
    type: "select",
    required: true,
    gridCols: 1,
    options: CATEGORY_OPTIONS.map((o) => ({ ...o, label: categoryLabel(t, o.value, o.label) })),
  },
  {
    name: "numberingPattern",
    label: t("financeDayBookTypes.form.numberingPattern"),
    type: "select",
    required: true,
    gridCols: 1,
    options: NUMBERING_PATTERN_OPTIONS.map((o) => ({ ...o, label: numberingLabel(t, o.value, o.label) })),
  },
  { name: "controlAccountId", label: t("financeDayBookTypes.form.controlAccount"), type: "select", required: true, gridCols: 2, options: accountOptions },
  {
    name: "isCashBook",
    label: t("financeDayBookTypes.form.isCashBook"),
    type: "radio",
    gridCols: 1,
    options: [
      { label: t("common.yes"), value: "1" },
      { label: t("common.no"), value: "0" },
    ],
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeDayBookTypes.form.active"),
          type: "radio",
          options: [
            { label: t("financeDayBookTypes.status.active"), value: "1" },
            { label: t("financeDayBookTypes.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

// `t` = useT("finance")
export const getDayBookTypesTable = (router, t) => [
  {
    header: t("financeDayBookTypes.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => <bdi>{row.code}</bdi>,
  },
  { header: t("financeDayBookTypes.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  {
    header: t("financeDayBookTypes.columns.category"),
    accessor: "category",
    sortable: true,
    columnSearchable: true,
    render: (row) => (row.category ? categoryLabel(t, row.category) : "-"),
  },
  {
    header: t("financeDayBookTypes.columns.controlAccount"),
    accessor: "controlAccountCode",
    render: (row) => `${row.controlAccountCode} - ${row.controlAccountName}`,
  },
  {
    header: t("financeDayBookTypes.columns.numbering"),
    accessor: "numberingPattern",
    render: (row) => (row.numberingPattern ? numberingLabel(t, row.numberingPattern) : "-"),
  },
  {
    header: t("financeDayBookTypes.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeDayBookTypes.status.active") : t("financeDayBookTypes.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeDayBookTypes.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeDayBookTypes/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
