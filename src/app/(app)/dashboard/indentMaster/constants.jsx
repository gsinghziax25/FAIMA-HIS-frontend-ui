import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getIndentMasterTable = (router, t) => [
  {
    header: t("indentMaster.columns.indentNo"),
    accessor: "indentNo",
    sortable: true,
    render: (row) => (
      <span>
        <bdi>{row.indentNo}</bdi>
      </span>
    ),
  },
  {
    header: t("indentMaster.columns.indentDate"),
    accessor: "indentDate",
    render: (row) => <span>{row.indentDate}</span>,
  },
  {
    header: t("indentMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("indentMaster.status.active")
          : t("indentMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("indentMaster.columns.action"),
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

export const getIndentMasterFormFields = (isEditMode, t) => [
  {
    name: "indentNo",
    label: t("indentMaster.form.indentNo"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "indentDate",
    label: t("indentMaster.form.indentDate"),
    type: "date",
    required: true,
    gridCols: 1,
  },
  {
    name: "isShow",
    label: t("indentMaster.form.show"),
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
          label: t("indentMaster.form.active"),
          type: "radio",
          gridCols: 1,
          options: [
            { label: t("indentMaster.status.active"), value: "1" },
            { label: t("indentMaster.status.inactive"), value: "0" },
          ],
        },
        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   gridCols: 1,
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "2" },
        //   ],
        // },
      ]
    : []),
];
