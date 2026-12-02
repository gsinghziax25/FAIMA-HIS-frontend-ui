import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("opd")
export const getRoomMasterForm = ({ departmentOptions = [], isEditMode, t } = {}) => [
  {
    name: "roomNumber",
    label: t("roomMaster.form.roomNumber"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "roomName",
    label: t("roomMaster.form.roomName"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "departmentId",
    label: t("roomMaster.form.department"),
    type: "select",
    options: departmentOptions,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("roomMaster.form.active"),
          type: "radio",
          options: [
            { label: t("roomMaster.status.active"), value: "1" },
            { label: t("roomMaster.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getRoomMasterTable = (router, t) => [
  {
    header: t("roomMaster.columns.roomNumber"),
    accessor: "roomNumber",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        <bdi>{row?.roomNumber}</bdi>
      </div>
    ),
  },
  {
    header: t("roomMaster.columns.roomName"),
    accessor: "roomName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.roomName || "-"}</div>
    ),
  },
  {
    header: t("roomMaster.columns.department"),
    accessor: "departmentName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.departmentName || "-"}
      </div>
    ),
  },
  {
    header: t("roomMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("roomMaster.status.active") : t("roomMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("roomMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/opdRoomMaster/create?roomId=${row.id}`)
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
