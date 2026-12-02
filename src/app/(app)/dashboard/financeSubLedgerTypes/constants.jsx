import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

export const getSubLedgerTypeForm = (isEditMode, t) => [
  { name: "code", label: t("financeSubLedgerTypes.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeSubLedgerTypes.form.name"), type: "text", required: true, gridCols: 1 },
  {
    name: "crDrType",
    label: t("financeSubLedgerTypes.form.normalBalance"),
    type: "radio",
    required: true,
    gridCols: 1,
    options: [
      { label: t("financeSubLedgerTypes.crDrType.dr"), value: "Dr" },
      { label: t("financeSubLedgerTypes.crDrType.cr"), value: "Cr" },
    ],
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeSubLedgerTypes.form.active"),
          type: "radio",
          options: [
            { label: t("financeSubLedgerTypes.status.active"), value: "1" },
            { label: t("financeSubLedgerTypes.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

// `t` = useT("finance")
export const getSubLedgerTypesTable = (router, t) => [
  { header: t("financeSubLedgerTypes.columns.code"), accessor: "code", sortable: true, columnSearchable: true, render: (row) => <bdi>{row.code}</bdi> },
  { header: t("financeSubLedgerTypes.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  { header: t("financeSubLedgerTypes.columns.normalBalance"), accessor: "crDrType", render: (row) => (row.crDrType ? t(`financeSubLedgerTypes.crDrType.${keySlug(row.crDrType)}`, { defaultValue: row.crDrType }) : "-") },
  {
    header: t("financeSubLedgerTypes.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeSubLedgerTypes.status.active") : t("financeSubLedgerTypes.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeSubLedgerTypes.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeSubLedgerTypes/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
