import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getCityFormvalues = (isEditMode, cityById, stateOptions, loadCountryOptions, handleCountryChnage, t) => [
  {
    name: "countries",
    label: t("cityCreation.form.country"),
    type: "asyncSelect",
    loadOptions: loadCountryOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.countryName || "-",
    defaultOptions: isEditMode && cityById ? [{id: cityById?.data?.countryId, countryName: cityById?.data?.countryName}] : [],
    onChange: handleCountryChnage,
    required: true,
    gridCols: 1,
  },
  // {
  //   name: "countries",
  //   label: "Country",
  //   type: "select",
  //   options: countryOptions,
  //   required: true,
  //   gridCols: 1,
  // },
  {
    name: "stateId",
    label: t("cityCreation.form.state"),
    type: "select",
    options: stateOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "cityName",
    label: t("cityCreation.form.cityName"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("cityCreation.form.active"),
          type: "radio",
          options: [
            { label: t("cityCreation.status.active"), value: "1" },
            { label: t("cityCreation.status.inactive"), value: "2" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "2" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
  {
    name: "cityDescription",
    label: t("cityCreation.form.description"),
    type: "textarea",
    required: true,
    gridCols: 3,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("cityCreation.form.descriptionValidation"),
  },
];
export const getCityCreationTableColumns = (router, t) => [
  {
    header: t("cityCreation.columns.cityName"),
    accessor: "cityName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 capitalize">{row?.cityName}</div>
    ),
  },
  {
    header: t("cityCreation.columns.stateName"),
    accessor: "stateName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 capitalize">{row?.stateName}</div>
    ),
  },
  {
    header: t("cityCreation.columns.countryName"),
    accessor: "countryName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 capitalize">{row?.countryName}</div>
    ),
  },
  {
    header: t("cityCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "active" : "inActive"}
        // onClick={() => toggleActive(row.id)}
      >
       ● {row.isActive ? t("cityCreation.status.active") : t("cityCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("cityCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/cityCreation/create?cityId=${row.id}`)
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
