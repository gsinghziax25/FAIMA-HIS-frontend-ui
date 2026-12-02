import { Button } from "@/components/ui/button";
import { FiEdit, FiList } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

// Values are sent to / returned by the API; only the displayed label is translated.
const CLASSIFICATIONS = ["Asset", "Liability", "Equity", "Income", "Expense"];
const classificationLabel = (t, value) =>
  t(`financeAccountGroups.classification.${keySlug(value)}`, { defaultValue: value });

// `t` = useT("finance")
export const getAccountGroupForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("financeAccountGroups.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
    // Code is the natural key used everywhere else in the Chart of Accounts —
    // changing it after creation would silently break sub-group/account references.
    disabled: isEditMode,
  },
  {
    name: "name",
    label: t("financeAccountGroups.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "classification",
    label: t("financeAccountGroups.form.classification"),
    type: "select",
    required: true,
    gridCols: 1,
    // Drives the Balance Sheet report — every account under this group is treated as this
    // classification there (see BalanceSheetReportService in HIS_Finance_Core).
    options: CLASSIFICATIONS.map((c) => ({ label: classificationLabel(t, c), value: c })),
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeAccountGroups.form.active"),
          type: "radio",
          options: [
            { label: t("financeAccountGroups.status.active"), value: "1" },
            { label: t("financeAccountGroups.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getAccountGroupsTable = (router, t) => [
  {
    header: t("financeAccountGroups.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => <div className="text-sm leading-5"><bdi>{row?.code}</bdi></div>,
  },
  {
    header: t("financeAccountGroups.columns.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.name}</div>
    ),
  },
  {
    header: t("financeAccountGroups.columns.classification"),
    accessor: "classification",
    sortable: true,
    render: (row) => <div className="text-sm leading-5">{row?.classification ? classificationLabel(t, row.classification) : ""}</div>,
  },
  {
    header: t("financeAccountGroups.columns.subGroups"),
    accessor: "subGroupCount",
    render: (row) => <div className="text-sm leading-5"><bdi>{row?.subGroupCount}</bdi></div>,
  },
  {
    header: t("financeAccountGroups.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeAccountGroups.status.active") : t("financeAccountGroups.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeAccountGroups.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          title={t("common.edit")}
          aria-label={t("common.edit")}
          onClick={() =>
            router.push(`/dashboard/financeAccountGroups/create?groupId=${row.id}`)
          }
          className="cursor-pointer transition hover:scale-110"
        >
          <FiEdit className="w-5 h-5" />
        </button>
        <button
          title={t("financeAccountGroups.columns.subGroups")}
          aria-label={t("financeAccountGroups.columns.subGroups")}
          onClick={() =>
            router.push(`/dashboard/financeAccountGroups/${row.id}/subGroups`)
          }
          className="cursor-pointer transition hover:scale-110"
        >
          <FiList className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
