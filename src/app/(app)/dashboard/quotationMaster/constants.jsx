import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getQuotationMasterTable = (router, t) => [
  {
    header: t("quotationMaster.columns.indent"),
    accessor: "indent",
    render: (row) => <span>{row.indent}</span>,
  },
  {
    header: t("quotationMaster.columns.indentNo"),
    accessor: "indentNumber",
    sortable: true,
    render: (row) => (
      <span>
        <bdi>{row.indentNumber}</bdi>
      </span>
    ),
  },
  {
    header: t("quotationMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("quotationMaster.status.active")
          : t("quotationMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("quotationMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        className="cursor-pointer transition hover:scale-110"
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() =>
          router.push(`/dashboard/indentMaster/create?indentMasterId=${row.id}`)
        }
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];

export const getQuotationMasterForm = (
  isEditMode,
  t,
  indentMasterOptions,
  ledgerMasterOptions
) => [
  {
    name: "quatationDate",
    label: t("quotationMaster.form.quotationDate"),
    type: "date",
    required: false,
    gridCols: 1,
  },
  {
    name: "quatationNo",
    label: t("quotationMaster.form.quotationNumber"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "indentNo",
    label: t("quotationMaster.form.indentNumber"),
    type: "select",
    options: indentMasterOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "ledgerId",
    label: t("quotationMaster.form.ledgerList"),
    type: "select",
    required: true,
    gridCols: 1,
    options: ledgerMasterOptions,
  },

  {
    name: "remarks",
    label: t("quotationMaster.form.remarks"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "isShow",
    label: t("quotationMaster.form.isShow"),
    type: "radio",
    options: [
      { label: t("common.yes"), value: "1" },
      { label: t("common.no"), value: "0" },
    ],
    required: true,
    gridCols: 1,
  },
];
