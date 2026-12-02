import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("org")
export const getLocationTableColumns = (router, t) => [
  {
    header: t("locationCreation.columns.locationName"),
    accessor: "locationName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-80.5 text-sm leading-5">{row?.locationName}</div>
    ),
  },
  {
    header: t("locationCreation.columns.clinicName"),
    accessor: "clinicName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-80.5 text-sm leading-5">{row?.clinicName}</div>
    ),
  },
  {
    header: t("locationCreation.columns.description"),
    accessor: "locationDescription",
    sortable: true,
    columnSearchable: true,
    allowFilter: false,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.locationDescription}
      </div>
    ),
  },
  {
    header: t("locationCreation.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("locationCreation.status.active")
          : t("locationCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("locationCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/locationCreation/create?locationId=${row.id}`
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

export const getLocationCreationForm = (
  form3Ref,
  locationById,
  isEditMode,
  loadClinicTypeOptions,
  t
) => [
  {
    name: "locationName",
    label: t("locationCreation.form.locationName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "clinicName",
    label: t("locationCreation.form.clinicName"),
    type: "asyncSelect",
    loadOptions: loadClinicTypeOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.clinicTypeName,
    defaultOptions: isEditMode && locationById ? [{id: locationById.data.clinicTypeId, clinicTypeName: locationById.data.clinicTypeName}] : [],
    required: true,
    gridCols: 1,
  },
  {
    name: "identifier",
    label: t("locationCreation.form.identifier"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "fromDate",
    label: t("locationCreation.form.fromDate"),
    type: "date",
    required: true,
    gridCols: 1,
    max: () => form3Ref.current?.getValues?.()?.toDate || undefined,
  },
  {
    name: "toDate",
    label: t("locationCreation.form.toDate"),
    type: "date",
    required: true,
    gridCols: 1,
    min: () => form3Ref.current?.getValues?.()?.fromDate || undefined,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("locationCreation.form.active"),
          type: "radio",
          defaultValue: isEditMode
            ? locationById?.data?.isActive
              ? "1"
              : "0"
            : "1",
          options: [
            { label: t("locationCreation.status.active"), value: "1" },
            { label: t("locationCreation.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },

        // {
        //   name: "isDeleted",
        //   label: "Delete",
        //   type: "radio",
        //   defaultValue: "0",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "0" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
  {
    name: "description",
    label: t("locationCreation.form.description"),
    type: "textarea",
    required: true,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("locationCreation.form.descriptionValidation"),
    gridCols: 3,
  },
];
