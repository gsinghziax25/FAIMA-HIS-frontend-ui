import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getAppointmentTypeForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("appointmentType.fields.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("appointmentType.fields.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "colorCode",
    label: t("appointmentType.fields.colorCode"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "defaultDurationMinutes",
    label: t("appointmentType.fields.duration"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("appointmentType.fields.active"),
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
export const getAppointmentTypeTableColumns = (router, t) => [
  {
    header: t("appointmentType.fields.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.code}</div>
    ),
  },
  {
    header: t("appointmentType.fields.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.name}</div>
    ),
  },
  {
    header: t("appointmentType.fields.colorCode"),
    accessor: "colorCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row.colorCode}</div>
    ),
  },
  {
    header: t("appointmentType.fields.duration"),
    accessor: "defaultDurationMinutes",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row.defaultDurationMinutes}
      </div>
    ),
  },
  {
    header: t("appointmentType.fields.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("appointmentType.status.active") : t("appointmentType.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("appointmentType.fields.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/appointmentTypeCreation/create?appointmentType=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110"
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
