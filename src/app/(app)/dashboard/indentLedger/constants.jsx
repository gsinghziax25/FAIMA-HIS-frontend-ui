import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("stock")
export const getIndentLedgerTable = (router, t) => [
  {
    header: t("indentLedger.columns.indentNo"),
    accessor: "indentNumber",
    sortable: true,
    render: (row) => <bdi>{row.indentNumber}</bdi>,
  },
  {
    header: t("indentLedger.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("indentLedger.status.active")
          : t("indentLedger.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("indentLedger.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        className="cursor-pointer transition hover:scale-110"
        onClick={() =>
          router.push(`/dashboard/indentLedger/create?indentLedgerId=${row.id}`)
        }
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];

export const indentLedgerForm = (
  isEditMode,
  indentMasterOptions,
  vendorMasterOptions = [],
  t
) => [
  {
    name: "indentId",
    label: t("indentLedger.form.indentNo"),
    type: "select",
    options: indentMasterOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "vendorId",
    label: t("indentLedger.form.vendorList"),
    type: "select",
    options: vendorMasterOptions,
    required: true,
    gridCols: 1,
  },

  {
    name: "isShow",
    label: t("indentLedger.form.isShow"),
    type: "radio",
    options: [
      { label: t("common.yes"), value: "1" },
      { label: t("common.no"), value: "0" },
    ],
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("indentLedger.form.active"),
          type: "radio",
          options: [
            { label: t("indentLedger.status.active"), value: "1" },
            { label: t("indentLedger.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];
