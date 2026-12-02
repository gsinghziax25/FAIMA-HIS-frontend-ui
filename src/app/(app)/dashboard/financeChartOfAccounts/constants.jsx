import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

// `t` = useT("finance")
export const getAccountForm = (isEditMode, t, { groupOptions, subGroupOptions, subLedgerOptions, costCentreOptions }) => {
  const yesNo = [
    { label: t("common.yes"), value: "1" },
    { label: t("common.no"), value: "0" },
  ];

  return [
    ...(isEditMode
      ? []
      : [{ name: "prefix", label: t("financeChartOfAccounts.form.prefix"), type: "text", required: true, gridCols: 1 }]),
    { name: "name", label: t("financeChartOfAccounts.form.name"), type: "text", required: true, gridCols: 1 },
    { name: "shortName", label: t("financeChartOfAccounts.form.shortName"), type: "text", gridCols: 1 },
    { name: "fullName", label: t("financeChartOfAccounts.form.fullName"), type: "text", gridCols: 1 },
    {
      name: "accountGroupId",
      label: t("financeChartOfAccounts.form.accountGroup"),
      type: "select",
      required: true,
      gridCols: 1,
      disabled: isEditMode,
      options: groupOptions,
    },
    {
      name: "accountSubGroupId",
      label: t("financeChartOfAccounts.form.accountSubGroup"),
      type: "select",
      required: true,
      gridCols: 1,
      disabled: isEditMode || subGroupOptions.length === 0,
      options: subGroupOptions,
    },
    {
      name: "subLedgerTypeId",
      label: t("financeChartOfAccounts.form.subLedgerType"),
      type: "select",
      gridCols: 1,
      options: subLedgerOptions,
    },
    {
      name: "costCentreId",
      label: t("financeChartOfAccounts.form.costCentre"),
      type: "select",
      gridCols: 1,
      options: costCentreOptions,
    },
    {
      name: "normalBalance",
      label: t("financeChartOfAccounts.form.normalBalance"),
      type: "radio",
      required: true,
      gridCols: 1,
      options: [
        { label: t("financeChartOfAccounts.balance.debit"), value: "Dr" },
        { label: t("financeChartOfAccounts.balance.credit"), value: "Cr" },
      ],
    },
    { name: "relatedAccountCode", label: t("financeChartOfAccounts.form.relatedAccountCode"), type: "text", gridCols: 1 },
    { name: "specialDescription", label: t("financeChartOfAccounts.form.notes"), type: "text", gridCols: 1 },
    { name: "requiresAnalysisCode", label: t("financeChartOfAccounts.form.requiresAnalysisCode"), type: "radio", gridCols: 1, options: yesNo },
    { name: "requiresCostCentre", label: t("financeChartOfAccounts.form.requiresCostCentre"), type: "radio", gridCols: 1, options: yesNo },
    { name: "isExpenseAccount", label: t("financeChartOfAccounts.form.isExpenseAccount"), type: "radio", gridCols: 1, options: yesNo },
    { name: "allowInterUnit", label: t("financeChartOfAccounts.form.allowInterUnit"), type: "radio", gridCols: 1, options: yesNo },
    { name: "isDisplayInReports", label: t("financeChartOfAccounts.form.isDisplayInReports"), type: "radio", gridCols: 1, options: yesNo },
    ...(isEditMode
      ? [
          { name: "isTransactionLocked", label: t("financeChartOfAccounts.form.isTransactionLocked"), type: "radio", gridCols: 1, options: yesNo },
          { name: "isPaymentStopped", label: t("financeChartOfAccounts.form.isPaymentStopped"), type: "radio", gridCols: 1, options: yesNo },
          {
            name: "isActive",
            label: t("financeChartOfAccounts.form.active"),
            type: "radio",
            gridCols: 1,
            options: [
              { label: t("financeChartOfAccounts.status.active"), value: "1" },
              { label: t("financeChartOfAccounts.status.inactive"), value: "0" },
            ],
          },
        ]
      : []),
  ];
};

export const getAccountsTable = (router, t) => [
  { header: t("financeChartOfAccounts.columns.code"), accessor: "code", sortable: true, columnSearchable: true },
  { header: t("financeChartOfAccounts.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  { header: t("financeChartOfAccounts.columns.group"), accessor: "accountGroupName" },
  { header: t("financeChartOfAccounts.columns.subGroup"), accessor: "accountSubGroupName" },
  {
    header: t("financeChartOfAccounts.columns.balance"),
    accessor: "normalBalance",
    render: (row) =>
      row.normalBalance
        ? t(`financeChartOfAccounts.balance.${keySlug(row.normalBalance)}`, { defaultValue: row.normalBalance })
        : "—",
  },
  {
    header: t("financeChartOfAccounts.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeChartOfAccounts.status.active") : t("financeChartOfAccounts.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeChartOfAccounts.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeChartOfAccounts/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
