import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

export const ANESTHESIA_TYPE_OPTIONS = [
  { label: "General", value: "General" },
  { label: "Regional", value: "Regional" },
  { label: "Local", value: "Local" },
  { label: "Sedation", value: "Sedation" },
];

export const PROCEDURE_GRADE_OPTIONS = [
  { label: "Minor", value: "Minor" },
  { label: "Intermediate", value: "Intermediate" },
  { label: "Major", value: "Major" },
  { label: "Complex", value: "Complex" },
];

// Picks an EXISTING chargemaster entry (dbo.ServiceMaster) and adds only the
// OT-specific extension fields — Code/Name/Duration/Speciality all come from
// the linked service, not re-entered here (see OT_SurgicalProcedureMaster
// entity comment for why).
// `t` = useT("ot")
export const getProcedureForm = ({
  loadServices,
  serviceId,
  serviceLabel,
  isEditMode,
  t,
}) => [
  {
    name: "serviceId",
    label: t("procedureMaster.form.service"),
    type: "asyncSelect",
    loadOptions: loadServices,
    defaultOptions:
      serviceId && serviceLabel
        ? [{ id: serviceId, serviceName: serviceLabel }]
        : [],
    getOptionValue: (s) => s.id,
    getOptionLabel: (s) =>
      s?.serviceCode
        ? `${s.serviceName} (${s.serviceCode})`
        : s?.serviceName || serviceLabel,
    required: true,
    disabled: isEditMode,
    gridCols: 2,
  },
  {
    name: "anesthesiaType",
    label: t("procedureMaster.form.anesthesiaType"),
    type: "select",
    options: ANESTHESIA_TYPE_OPTIONS.map((o) => ({
      ...o,
      label: t(`procedureMaster.anesthesiaType.${keySlug(o.value)}`, {
        defaultValue: o.label,
      }),
    })),
    gridCols: 1,
  },
  {
    name: "grade",
    label: t("procedureMaster.form.grade"),
    type: "select",
    options: PROCEDURE_GRADE_OPTIONS.map((o) => ({
      ...o,
      label: t(`procedureMaster.grade.${keySlug(o.value)}`, {
        defaultValue: o.label,
      }),
    })),
    gridCols: 1,
  },
  {
    name: "requiresImplant",
    label: t("procedureMaster.form.requiresImplant"),
    type: "radio",
    options: [
      { label: t("common.yes"), value: "1" },
      { label: t("common.no"), value: "0" },
    ],
    gridCols: 1,
  },
  {
    name: "description",
    label: t("procedureMaster.form.otNotes"),
    type: "textarea",
    placeholder: t("procedureMaster.form.otNotesPlaceholder"),
    gridCols: 2,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("procedureMaster.form.active"),
          type: "radio",
          options: [
            { label: t("procedureMaster.status.active"), value: "1" },
            { label: t("procedureMaster.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getProcedureTable = (router, t) => [
  {
    header: t("procedureMaster.columns.serviceCode"),
    accessor: "serviceCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.serviceCode ? <bdi>{row.serviceCode}</bdi> : "-"}
      </div>
    ),
  },
  {
    header: t("procedureMaster.columns.serviceName"),
    accessor: "serviceName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.serviceName || "-"}
      </div>
    ),
  },
  {
    header: t("procedureMaster.columns.speciality"),
    accessor: "specialityName",
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.specialityName || "-"}
      </div>
    ),
  },
  {
    header: t("procedureMaster.columns.estDuration"),
    accessor: "estimatedDurationMin",
    render: (row) => (
      <div className="text-sm leading-5">
        {row?.estimatedDurationMin != null ? (
          <>
            <bdi>{row.estimatedDurationMin}</bdi>{" "}
            {t("procedureMaster.minutesShort")}
          </>
        ) : (
          "-"
        )}
      </div>
    ),
  },
  {
    header: t("procedureMaster.columns.anesthesia"),
    accessor: "anesthesiaType",
    render: (row) => (
      <div className="text-sm leading-5">
        {row?.anesthesiaType
          ? t(`procedureMaster.anesthesiaType.${keySlug(row.anesthesiaType)}`, {
              defaultValue: row.anesthesiaType,
            })
          : "-"}
      </div>
    ),
  },
  {
    header: t("procedureMaster.columns.grade"),
    accessor: "grade",
    render: (row) => (
      <div className="text-sm leading-5">
        {row?.grade
          ? t(`procedureMaster.grade.${keySlug(row.grade)}`, {
              defaultValue: row.grade,
            })
          : "-"}
      </div>
    ),
  },
  {
    header: t("procedureMaster.columns.implant"),
    accessor: "requiresImplant",
    render: (row) => (
      <span
        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
          row?.requiresImplant
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : "bg-gray-100 text-gray-600 border-gray-300"
        }`}
      >
        {row?.requiresImplant
          ? t("procedureMaster.implant.required")
          : t("procedureMaster.implant.notRequired")}
      </span>
    ),
  },
  {
    header: t("procedureMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("procedureMaster.status.active")
          : t("procedureMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("procedureMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/otProcedureMaster/create?procedureId=${row.id}`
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
