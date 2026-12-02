import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

export const WARD_TYPE_OPTIONS = [
  { label: "General", value: "General" },
  { label: "ICU", value: "ICU" },
  { label: "HDU", value: "HDU" },
  { label: "Isolation", value: "Isolation" },
  { label: "Maternity", value: "Maternity" },
  { label: "Pediatric", value: "Pediatric" },
  { label: "Surgical", value: "Surgical" },
];

export const GENDER_RESTRICTION_OPTIONS = [
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
  { label: "Other", value: "Other" },
];

// `t` = useT("ipd")
export const getWardForm = (
  isEditMode,
  t,
  loadSpecialityOptions,
  editWardData
) => [
  {
    name: "wardCode",
    label: t("wardMaster.form.wardCode"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "wardName",
    label: t("wardMaster.form.wardName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "wardType",
    label: t("wardMaster.form.wardType"),
    type: "select",
    options: WARD_TYPE_OPTIONS?.map((o) => ({
      ...o,
      label: t(`wardMaster.wardType.${keySlug(o.value)}`, {
        defaultValue: o.label,
      }),
    })),
    required: true,
    gridCols: 1,
  },
  {
    name: "floor",
    label: t("wardMaster.form.floor"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "building",
    label: t("wardMaster.form.building"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "licensedBeds",
    label: t("wardMaster.form.licensedBeds"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "operationalBeds",
    label: t("wardMaster.form.operationalBeds"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "temporarilyUnavailableBeds",
    label: t("wardMaster.form.temporarilyUnavailableBeds"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "specialtyId",
    label: t("wardMaster.form.specialty"),
    type: "asyncSelect",
    loadOptions: loadSpecialityOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.specialityName || "-",
    defaultOptions:
      isEditMode && editWardData
        ? [
            {
              id: editWardData.specialtyId,
              specialityName: editWardData?.specialityName,
            },
          ]
        : [],
    required: true,
    gridCols: 1,
  },
  {
    name: "genderRestriction",
    label: t("wardMaster.form.genderRestriction"),
    type: "select",
    options: GENDER_RESTRICTION_OPTIONS.map((option) => ({
      ...option,
      label: t(`wardMaster.genderRestriction.${keySlug(option.value)}`, {
        defaultValue: option.label,
      }),
    })),
    gridCols: 1,
  },
  {
    name: "patientTypeRestriction",
    label: t("wardMaster.form.patientTypeRestriction"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "isolationCapable",
    label: t("wardMaster.form.isolationCapable"),
    type: "radio",
    options: [
      {
        label: t("wardMaster.status.yes"),
        value: "1",
      },
      {
        label: t("wardMaster.status.no"),
        value: "0",
      },
    ],
    gridCols: 1,
  },
  {
    name: "placementConstraints",
    label: t("wardMaster.form.placementConstraints"),
    type: "textarea",
    gridCols: 2,
  },
  {
    name: "description",
    label: t("wardMaster.form.description"),
    type: "textarea",
    gridCols: 2,
    minLength: 0,
    maxLength: 500,
    validationMessage: "Description must be between 10 and 500 characters.",
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("wardMaster.form.active"),
          type: "radio",
          options: [
            { label: t("wardMaster.status.active"), value: "1" },
            { label: t("wardMaster.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getWardTable = (router, t) => [
  {
    header: t("wardMaster.columns.wardCode"),
    accessor: "wardCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        <bdi>{row?.wardCode}</bdi>
      </div>
    ),
  },
  {
    header: t("wardMaster.columns.wardName"),
    accessor: "wardName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.wardName}</div>
    ),
  },
  {
    header: t("wardMaster.columns.wardType"),
    accessor: "wardType",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.wardType
          ? t(`wardMaster.wardType.${keySlug(row.wardType)}`, {
              defaultValue: row.wardType,
            })
          : "-"}
      </div>
    ),
  },
  {
    header: t("wardMaster.columns.building"),
    accessor: "building",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.building || "-"}</div>
    ),
  },
  {
    header: t("wardMaster.columns.floor"),
    accessor: "floor",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.floor || "-"}</div>
    ),
  },
  {
    header: t("wardMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("wardMaster.status.active")
          : t("wardMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("wardMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/ipdWardMaster/create?wardId=${row.id}`)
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
