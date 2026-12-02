import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

export const THEATRE_TYPE_OPTIONS = [
  { label: "Major", value: "Major" },
  { label: "Minor", value: "Minor" },
  { label: "Day Care", value: "Day Care" },
  { label: "Emergency", value: "Emergency" },
];

export const THEATRE_STATUS_OPTIONS = [
  { label: "Available", value: "Available" },
  { label: "In Use", value: "In Use" },
  { label: "Under Maintenance", value: "Under Maintenance" },
  { label: "Closed", value: "Closed" },
];

// `t` = useT("ot")
export const getTheatreForm = (isEditMode, t) => [
  {
    name: "theatreCode",
    label: t("theatreMaster.form.theatreCode"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "theatreName",
    label: t("theatreMaster.form.theatreName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "theatreType",
    label: t("theatreMaster.form.theatreType"),
    type: "select",
    options: THEATRE_TYPE_OPTIONS.map((o) => ({
      ...o,
      label: t(`theatreMaster.theatreType.${keySlug(o.value)}`, { defaultValue: o.label }),
    })),
    gridCols: 1,
  },
  {
    name: "status",
    label: t("theatreMaster.form.status"),
    type: "select",
    options: THEATRE_STATUS_OPTIONS.map((o) => ({
      ...o,
      label: t(`theatreMaster.theatreStatus.${keySlug(o.value)}`, { defaultValue: o.label }),
    })),
    gridCols: 1,
  },
  {
    name: "floor",
    label: t("theatreMaster.form.floor"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "building",
    label: t("theatreMaster.form.building"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "description",
    label: t("theatreMaster.form.description"),
    type: "textarea",
    gridCols: 2,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("theatreMaster.form.active"),
          type: "radio",
          options: [
            { label: t("theatreMaster.status.active"), value: "1" },
            { label: t("theatreMaster.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

const THEATRE_STATUS_STYLES = {
  Available: "bg-green-50 text-green-700 border-green-200",
  "In Use": "bg-orange-50 text-orange-700 border-orange-200",
  "Under Maintenance": "bg-amber-50 text-amber-700 border-amber-200",
  Closed: "bg-gray-100 text-gray-600 border-gray-300",
};

export const getTheatreTable = (router, t) => [
  {
    header: t("theatreMaster.columns.theatreCode"),
    accessor: "theatreCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5"><bdi>{row?.theatreCode}</bdi></div>
    ),
  },
  {
    header: t("theatreMaster.columns.theatreName"),
    accessor: "theatreName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.theatreName}</div>
    ),
  },
  {
    header: t("theatreMaster.columns.type"),
    accessor: "theatreType",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.theatreType
          ? t(`theatreMaster.theatreType.${keySlug(row.theatreType)}`, { defaultValue: row.theatreType })
          : "-"}</div>
    ),
  },
  {
    header: t("theatreMaster.columns.buildingFloor"),
    accessor: "building",
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {[row?.building, row?.floor].filter(Boolean).join(" / ") || "-"}
      </div>
    ),
  },
  {
    header: t("theatreMaster.columns.status"),
    accessor: "status",
    render: (row) => (
      <span
        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
          THEATRE_STATUS_STYLES[row?.status] || "bg-gray-100 text-gray-600 border-gray-300"
        }`}
      >
        {row?.status
          ? t(`theatreMaster.theatreStatus.${keySlug(row.status)}`, { defaultValue: row.status })
          : "-"}
      </span>
    ),
  },
  {
    header: t("theatreMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("theatreMaster.status.active") : t("theatreMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("theatreMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/otTheatreMaster/create?theatreId=${row.id}`)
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
