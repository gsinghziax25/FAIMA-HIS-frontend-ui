import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { dateLocale } from "@/lib/i18n/format";

// `t` = useT("finance")
export const getAccountingPeriodForm = (isEditMode, t) => [
  { name: "code", label: t("financeAccountingPeriods.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeAccountingPeriods.form.name"), type: "text", required: true, gridCols: 1 },
  { name: "startDate", label: t("financeAccountingPeriods.form.startDate"), type: "date", required: true, gridCols: 1 },
  { name: "endDate", label: t("financeAccountingPeriods.form.endDate"), type: "date", required: true, gridCols: 1 },
  ...(isEditMode
    ? [
        {
          name: "isLocked",
          label: t("financeAccountingPeriods.form.locked"),
          type: "radio",
          options: [
            { label: t("financeAccountingPeriods.status.locked"), value: "1" },
            { label: t("financeAccountingPeriods.status.unlocked"), value: "0" },
          ],
          gridCols: 1,
        },
        {
          name: "isActive",
          label: t("financeAccountingPeriods.form.active"),
          type: "radio",
          options: [
            { label: t("financeAccountingPeriods.status.active"), value: "1" },
            { label: t("financeAccountingPeriods.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

// `t` = useT("finance"), `lang` = current UI language
export const getAccountingPeriodsTable = (router, t, lang) => [
  { header: t("financeAccountingPeriods.columns.code"), accessor: "code", sortable: true, columnSearchable: true },
  { header: t("financeAccountingPeriods.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  { header: t("financeAccountingPeriods.columns.startDate"), accessor: "startDate", render: (row) => <bdi>{new Date(row.startDate).toLocaleDateString(dateLocale(lang))}</bdi> },
  { header: t("financeAccountingPeriods.columns.endDate"), accessor: "endDate", render: (row) => <bdi>{new Date(row.endDate).toLocaleDateString(dateLocale(lang))}</bdi> },
  {
    header: t("financeAccountingPeriods.columns.locked"),
    accessor: "isLocked",
    render: (row) => (
      <Button size="sm" variant={row.isLocked ? "dangerOutline" : "primary"}>
        {row.isLocked ? t("financeAccountingPeriods.status.locked") : t("financeAccountingPeriods.status.unlocked")}
      </Button>
    ),
  },
  {
    header: t("financeAccountingPeriods.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeAccountingPeriods.status.active") : t("financeAccountingPeriods.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeAccountingPeriods.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeAccountingPeriods/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
