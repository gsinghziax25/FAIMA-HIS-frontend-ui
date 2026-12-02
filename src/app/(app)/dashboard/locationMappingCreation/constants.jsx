import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("org")
export const getLocationMappingForm = (
  isEditMode,
  t,
  locationOptions,
  doctorTypeOptions,
  doctorOptions,
  specialityOptions,
  form3Ref,
  locationById,
  dependencyState = {}
) => [
  {
    name: "locationId",
    label: t("locationMappingCreation.form.location"),
    type: "select",
    options: locationOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "providerTypeId",
    label: t("locationMappingCreation.form.providerType"),
    type: "select",
    options: doctorTypeOptions,
    required: true,
    gridCols: 1,
  },

  {
    name: "providerId",
    label: t("locationMappingCreation.form.provider"),
    type: "select",
    options: doctorOptions,
    required: true,
    disabled: dependencyState.isProviderDisabled,
    placeholder: dependencyState.isProviderDisabled
      ? t("locationMappingCreation.form.selectProviderTypeFirst")
      : t("locationMappingCreation.form.selectPlaceholder"),
    gridCols: 1,
  },
  {
    name: "specialityId",
    label: t("locationMappingCreation.form.speciality"),
    type: "select",
    options: specialityOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "fromDate",
    label: t("locationMappingCreation.form.fromDate"),
    type: "date",
    required: true,
    gridCols: 1,
    max: () => form3Ref.current?.getValues?.()?.toDate || undefined,
  },
  {
    name: "toDate",
    label: t("locationMappingCreation.form.toDate"),
    type: "date",
    required: true,
    gridCols: 1,
    min: () => form3Ref.current?.getValues?.()?.fromDate || undefined,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("locationMappingCreation.form.active"),
          type: "radio",
          defaultValue: isEditMode ? (locationById?.isActive ? "1" : "2") : "1",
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
        //   defaultValue: "0",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "0" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
];
export const getLocationMappingTableColumns = (router, t) => [
  {
    header: t("locationMappingCreation.columns.locationName"),
    accessor: "locationName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row.locationName}</div>
    ),
  },
  {
    header: t("locationMappingCreation.columns.provider"),
    accessor: "providerName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row.providerName}</div>
    ),
  },
  {
    header: t("locationMappingCreation.columns.speciality"),
    accessor: "specialityName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row.specialityName}</div>
    ),
  },

  {
    header: t("locationMappingCreation.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("locationMappingCreation.status.active")
          : t("locationMappingCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("locationMappingCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          title={t("locationMappingCreation.actions.edit")}
          aria-label={t("locationMappingCreation.actions.edit")}
          onClick={() =>
            router.push(
              `/dashboard/locationMappingCreation/create?locationId=${row.id}`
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
