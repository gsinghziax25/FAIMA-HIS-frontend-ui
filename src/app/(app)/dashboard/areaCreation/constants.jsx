import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getAreaFormValues = ({ stateOptions, cityOptions, isEditMode, loadCountryOptions, areaByIdData, t }) => [
  {
    name: "countryId",
    label: t("areaCreation.form.country"),
    type: "asyncSelect",
    loadOptions: loadCountryOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.countryName || "-",
    defaultOptions: isEditMode && areaByIdData ? [{id: areaByIdData?.countryId, countryName: areaByIdData?.countryName}] : [],
    required: true,
    gridCols: 1,
  },
  // {
  //   name: "countryId",
  //   label: "Country",
  //   type: "select",
  //   options: countryOptions,
  //   required: true,
  //   gridCols: 1,
  // },
  {
    name: "stateId",
    label: t("areaCreation.form.state"),
    type: "select",
    options: stateOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "cityId",
    label: t("areaCreation.form.city"),
    type: "select",
    options: cityOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "areaName",
    label: t("areaCreation.form.areaName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "description",
    label: t("areaCreation.form.description"),
    type: "textarea",
    required: true,
    gridCols: 2,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("areaCreation.form.descriptionValidation"),
  },

  ...(isEditMode
    ? [
        {
          name: "active",
          label: t("areaCreation.form.active"),
          type: "radio",
          options: [
            { label: t("areaCreation.status.active"), value: "1" },
            { label: t("areaCreation.status.inactive"), value: "2" },
          ],
          gridCols: 1,
        },
      ]
    : []),
  
];

export const getAreatableColumns = (router, t) => [
  {
    header: t("areaCreation.columns.areaName"),
    accessor: "areaName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.areaName}</div>
    ),
  },
  {
    header: t("areaCreation.columns.cityName"),
    accessor: "cityName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.cityName}</div>
    ),
  },
  {
    header: t("areaCreation.columns.stateName"),
    accessor: "stateName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.stateName}</div>
    ),
  },
  {
    header: t("areaCreation.columns.countryName"),
    accessor: "countryName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.countryName}</div>
    ),
  },
  // {
  //   header: "Area Description",
  //   accessor: "areaDescription",
  //   sortable: true,
  //   columnSearchable: true,
  //   render: (row) => (
  //     <div className="max-w-87.5 text-sm leading-5">{row.areaDescription}</div>
  //   ),
  // },
  {
    header: t("areaCreation.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "active" : "inActive"}
        // onClick={() => toggleActive(row.id)}
      >
        ● {row.isActive ? t("areaCreation.status.active") : t("areaCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("areaCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/areaCreation/create?areaId=${row.id}`)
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
