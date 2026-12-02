import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getBankForm = (isEditMode, t) => [
  { name: "code", label: t("financeBanks.form.code"), type: "text", required: true, gridCols: 1, disabled: isEditMode },
  { name: "name", label: t("financeBanks.form.name"), type: "text", required: true, gridCols: 1 },
  { name: "branchName", label: t("financeBanks.form.branchName"), type: "text", gridCols: 1 },
  { name: "accountNumber", label: t("financeBanks.form.accountNumber"), type: "text", gridCols: 1 },
  { name: "ifscCode", label: t("financeBanks.form.ifscCode"), type: "text", gridCols: 1 },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeBanks.form.active"),
          type: "radio",
          options: [
            { label: t("financeBanks.status.active"), value: "1" },
            { label: t("financeBanks.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

// `t` = useT("finance")
export const getBanksTable = (router, t) => [
  { header: t("financeBanks.columns.code"), accessor: "code", sortable: true, columnSearchable: true, render: (row) => <bdi>{row.code}</bdi> },
  { header: t("financeBanks.columns.name"), accessor: "name", sortable: true, columnSearchable: true },
  { header: t("financeBanks.columns.branch"), accessor: "branchName" },
  { header: t("financeBanks.columns.accountNumber"), accessor: "accountNumber", render: (row) => <bdi>{row.accountNumber}</bdi> },
  {
    header: t("financeBanks.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeBanks.status.active") : t("financeBanks.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeBanks.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeBanks/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
