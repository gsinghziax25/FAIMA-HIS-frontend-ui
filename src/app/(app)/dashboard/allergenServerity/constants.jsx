import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("clinical")
export const getAllergenSeverityForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("allergenServerity.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("allergenServerity.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  {
    name: "severityLevel",
    label: t("allergenServerity.form.severityLevel"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "colorCode",
    label: t("allergenServerity.form.colorCode"),
    type: "text",
    required: false,
    gridCols: 1,
  },

  {
    name: "requiresAlert",
    label: t("allergenServerity.form.requiresAlert"),
    type: "radio",
    defaultValue: "1",
    options: [
      { label: t("common.yes"), value: "1" },
      { label: t("common.no"), value: "0" },
    ],
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("allergenServerity.form.active"),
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

export const getAllergenSeveritycolumns = (router, t) => [
  {
    header: t("allergenServerity.columns.code"),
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
    header: t("allergenServerity.columns.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.name}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("allergenServerity.columns.severityLevel"),
    accessor: "severityLevel",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.severityLevel}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("allergenServerity.columns.colorCode"),
    accessor: "colorCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.colorCode}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("allergenServerity.columns.requiresAlert"),
    accessor: "requiresAlertSearch",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.requiresAlert ? t("common.yes") : t("common.no")}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("allergenServerity.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("allergenServerity.status.active")
          : t("allergenServerity.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("allergenServerity.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/allergenServerity/create?allergenServerityId=${row.id}`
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
