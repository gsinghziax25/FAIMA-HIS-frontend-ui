import { Button } from "@/components/ui/button";
import { FiEdit, FiCheckCircle } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

export const BED_TYPE_OPTIONS = [
  { label: "General", value: "General" },
  { label: "Semi-Private", value: "Semi-Private" },
  { label: "Private", value: "Private" },
  { label: "ICU", value: "ICU" },
  { label: "HDU", value: "HDU" },
  { label: "Isolation", value: "Isolation" },
];

export const LEVEL_OF_CARE_OPTIONS = [
  { label: "General", value: "General" },
  { label: "ICU", value: "ICU" },
  { label: "HDU", value: "HDU" },
  { label: "CCU", value: "CCU" },
  { label: "NICU", value: "NICU" },
  { label: "PICU", value: "PICU" },
  { label: "Emergency", value: "Emergency" },
  { label: "Observation", value: "Observation" },
  { label: "Isolation", value: "Isolation" },
];

// `t` = useT("ipd"). Values stay English (they are what the API stores / compares);
// only the displayed text is translated.
const bedTypeLabel = (t, value) =>
  value ? t(`bedMaster.bedType.${keySlug(value)}`, { defaultValue: value }) : "-";
const bedStatusLabel = (t, value) =>
  t(`bedMaster.bedStatus.${keySlug(value)}`, { defaultValue: value });

const StatusBadge = ({ status }) => {
  const t = useT("ipd");
  const value = status || "Vacant";
  const styles =
    value === "Occupied"
      ? "bg-red-50 text-red-700 border-red-200"
      : value === "Reserved"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-green-50 text-green-700 border-green-200";
  return (
    <div className="ms-5 flex gap-2 items-center">
      <label className="block font-medium md:text-sm lg:text-base">
        {t("bedMaster.form.status")}
      </label>
      <span
        className={`inline-block rounded-full border px-3 py-1.5 text-sm font-semibold ${styles}`}
      >
        {bedStatusLabel(t, value)}
      </span>
      <p className="text-xs text-gray-400">
        {t("bedMaster.form.statusNote")}
      </p>
    </div>
  );
};

// wardId here is a UI-only cascade selector (to filter the Room dropdown) — it is not part of
// the Bed DTO and is stripped out before submit. status is shown read-only and is never submitted
// either; the backend defaults new beds to "Vacant".
export const getBedForm = ({
  wardOptions = [],
  roomOptions = [],
  isEditMode,
  onWardChange,
  currentStatus,
  t,
} = {}) => [
  {
    name: "wardId",
    label: t("bedMaster.form.ward"),
    type: "select",
    options: wardOptions,
    required: true,
    onChange: onWardChange,
    gridCols: 1,
  },
  {
    name: "roomId",
    label: t("bedMaster.form.room"),
    type: "select",
    options: roomOptions,
    required: true,
    disabled: roomOptions.length === 0,
    gridCols: 1,
  },
  {
    name: "bedCode",
    label: t("bedMaster.form.bedCode"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "bedType",
    label: t("bedMaster.form.bedType"),
    type: "select",
    options: BED_TYPE_OPTIONS.map((o) => ({ ...o, label: bedTypeLabel(t, o.value) })),
    required: true,
    gridCols: 1,
  },
  {
    name: "dailyRate",
    label: t("bedMaster.form.dailyRate"),
    type: "float",
    gridCols: 1,
  },
  {
    name: "isolationCapable",
    label: t("bedMaster.form.isolationCapable"),
    type: "radio",
    options: [
      { label: t("bedMaster.status.yes"), value: "1" },
      { label: t("bedMaster.status.no"), value: "0" },
    ],
    gridCols: 1,
  },
  {
    name: "levelOfCare",
    label: t("bedMaster.form.levelOfCare"),
    type: "select",
    options: LEVEL_OF_CARE_OPTIONS.map((o) => ({
      ...o,
      label: t(`bedMaster.levelOfCare.${keySlug(o.value)}`, {
        defaultValue: o.label,
      }),
    })),
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("bedMaster.form.active"),
          type: "radio",
          options: [
            { label: t("bedMaster.status.active"), value: "1" },
            { label: t("bedMaster.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
      {
    name: "description",
    label: t("bedMaster.form.description"),
    type: "textarea",
    gridCols: 2,
  },
    {
    name: "statusDisplay",
    label: t("bedMaster.form.status"),
    type: "content",
    gridCols: 1,
    content: <StatusBadge status={currentStatus} />,
  },
];

export const getBedTable = (router, onMarkReady, t) => [
  {
    header: t("bedMaster.columns.bedCode"),
    accessor: "bedCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.bedCode}</div>
    ),
  },
  {
    header: t("bedMaster.columns.room"),
    accessor: "roomName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.roomName || "-"}</div>
    ),
  },
  {
    header: t("bedMaster.columns.ward"),
    accessor: "wardName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.wardName || "-"}</div>
    ),
  },
  {
    header: t("bedMaster.columns.bedType"),
    accessor: "bedType",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{bedTypeLabel(t, row?.bedType)}</div>
    ),
  },
  {
    header: t("bedMaster.columns.dailyRate"),
    accessor: "dailyRate",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.dailyRate != null ? row.dailyRate : "-"}
      </div>
    ),
  },
  {
    header: t("bedMaster.columns.status"),
    accessor: "status",
    render: (row) => {
      const status = row?.status || "Vacant";
      const styles =
        status === "Occupied"
          ? "bg-red-50 text-red-700 border-red-200"
          : status === "Reserved"
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : "bg-green-50 text-green-700 border-green-200";
      return (
        <span
          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles}`}
        >
          {bedStatusLabel(t, status)}
        </span>
      );
    },
  },
  {
    header: t("bedMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("bedMaster.status.active") : t("bedMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("bedMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          title={t("bedMaster.actions.edit")}
          aria-label={t("bedMaster.actions.edit")}
          onClick={() =>
            router.push(`/dashboard/ipdBedMaster/create?bedId=${row.id}`)
          }
          className="cursor-pointer transition hover:scale-110"
        >
          <FiEdit className="w-5 h-5" />
        </button>
        {/* Beds discharged into "Cleaning" need a way back to "Vacant" or the
            system dead-ends — minimal single-action recovery, not a full
            housekeeping workflow. */}
        {row?.status === "Cleaning" && (
          <button
            title={t("bedMaster.actions.markReady")}
            aria-label={t("bedMaster.actions.markReady")}
            onClick={() => onMarkReady?.(row)}
            className="cursor-pointer transition hover:scale-110 text-green-600"
          >
            <FiCheckCircle className="w-5 h-5" />
          </button>
        )}
      </div>
    ),
  },
];
