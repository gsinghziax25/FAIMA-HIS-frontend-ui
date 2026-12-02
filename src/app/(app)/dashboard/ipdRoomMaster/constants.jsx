import { Button } from "@/components/ui/button";
import { keySlug } from "@/lib/i18n/slug";
import { FiEdit } from "react-icons/fi";

export const GENDER_RESTRICTION_OPTIONS = [
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
  { label: "Other", value: "Other" },
];

export const OPERATIONAL_STATUS_OPTIONS = [
  { label: "Open", value: "Open" },
  { label: "Blocked", value: "Blocked" },
  { label: "Closed", value: "Closed" },
  { label: "Maintenance", value: "Maintenance" },
];

// `t` = useT("ipd")
export const getRoomForm = ({
  wardOptions = [],
  isEditMode,
  onWardChange,
  t,
  editRoomData,
  loadSpecialityOptions,
} = {}) => [
  {
    name: "wardId",
    label: t("roomMaster.form.ward"),
    type: "select",
    options: wardOptions,
    required: true,
    onChange: onWardChange,
    gridCols: 1,
  },
  {
    name: "roomCode",
    label: t("roomMaster.form.roomCode"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "roomName",
    label: t("roomMaster.form.roomName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "roomType",
    label: t("roomMaster.form.roomType"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "capacity",
    label: t("roomMaster.form.capacity"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "occupancyLimit",
    label: t("roomMaster.form.occupancyLimit"),
    type: "number",
    gridCols: 1,
  },

  // ==========================================
  // SPECIALTY
  // ==========================================
  {
    name: "specialtyId",
    label: t("roomMaster.form.specialty"),
    type: "asyncSelect",
    loadOptions: loadSpecialityOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.specialityName || "-",
    defaultOptions:
      isEditMode && editRoomData?.specialtyId && editRoomData?.specialityName
        ? [
            {
              id: editRoomData.specialtyId,
              specialityName: editRoomData.specialityName,
            },
          ]
        : [],
    gridCols: 1,
  },

  // ==========================================
  // GENDER RESTRICTION
  // ==========================================
  {
    name: "genderRestriction",
    label: t("roomMaster.form.genderRestriction"),
    type: "select",
    options: GENDER_RESTRICTION_OPTIONS.map((option) => ({
      ...option,
      label: t(`roomMaster.genderRestriction.${keySlug(option.value)}`, {
        defaultValue: option.label,
      }),
    })),
    gridCols: 1,
  },

  // ==========================================
  // ISOLATION
  // ==========================================
  {
    name: "isolationCapable",
    label: t("roomMaster.form.isolationCapable"),
    type: "radio",
    options: [
      {
        label: t("roomMaster.status.yes"),
        value: "1",
      },
      {
        label: t("roomMaster.status.no"),
        value: "0",
      },
    ],
    gridCols: 1,
  },

  // ==========================================
  // OPERATIONAL STATUS
  // ==========================================
  {
    name: "operationalStatus",
    label: t("roomMaster.form.operationalStatus"),
    type: "select",
    options: OPERATIONAL_STATUS_OPTIONS.map((option) => ({
      ...option,
      label: t(`roomMaster.operationalStatus.${keySlug(option.value)}`, {
        defaultValue: option.label,
      }),
    })),
    gridCols: 1,
  },

  {
    name: "description",
    label: t("roomMaster.form.description"),
    type: "textarea",
    gridCols: 2,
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

export const getRoomTable = (router, t) => [
  {
    header: t("roomMaster.columns.roomCode"),
    accessor: "roomCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.roomCode}</div>
    ),
  },
  {
    header: t("roomMaster.columns.roomName"),
    accessor: "roomName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.roomName}</div>
    ),
  },
  {
    header: t("roomMaster.columns.ward"),
    accessor: "wardName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.wardName || "-"}</div>
    ),
  },
  {
    header: t("roomMaster.columns.roomType"),
    accessor: "roomType",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.roomType || "-"}</div>
    ),
  },
  {
    header: t("roomMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("roomMaster.status.active")
          : t("roomMaster.status.inactive")}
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
            router.push(`/dashboard/ipdRoomMaster/create?roomId=${row.id}`)
          }
          className="cursor-pointer transition hover:scale-110"
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
