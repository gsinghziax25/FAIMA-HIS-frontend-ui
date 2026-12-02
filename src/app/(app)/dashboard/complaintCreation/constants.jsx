import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("clinical")
export const getComplaintForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("complaintCreation.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "complaintText",
    label: t("complaintCreation.form.complaint"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  {
    name: "category",
    label: t("complaintCreation.form.category"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "snomedCode",
    label: t("complaintCreation.form.snomedCode"),
    type: "text",
    required: false,
    gridCols: 1,
  },
  {
    name: "isEmergencyFlag",
    label: t("complaintCreation.form.isEmergency"),
    type: "radio",
    defaultValue: "false",
    options: [
      { label: t("common.yes"), value: "true" },
      { label: t("common.no"), value: "false" },
    ],
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("complaintCreation.form.active"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "0" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
];

export const getCpmplaintTable = (router, t) => [
  {
    header: t("complaintCreation.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.code}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("complaintCreation.columns.complaintText"),
    accessor: "complaintText",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.complaintText}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("complaintCreation.columns.category"),
    accessor: "category",
    columnSearchable: true,
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.category}</p>
        </div>
      </div>
    ),
  },

  {
    header: t("complaintCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("complaintCreation.status.active") : t("complaintCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("complaintCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/complaintCreation/create?complaintCreationId=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
          aria-label={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
