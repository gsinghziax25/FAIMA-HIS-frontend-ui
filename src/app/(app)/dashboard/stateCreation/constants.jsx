import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getStateFormValues = (isEditMode, loadCountryOptions, stateByIdData, t) => [
  {
    name: "countryId",
    label: t("stateCreation.form.country"),
    type: "asyncSelect",
    loadOptions: loadCountryOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.countryName || "-",
    defaultOptions: isEditMode && stateByIdData ? [{ id: stateByIdData.countryId, countryName: stateByIdData.countryName }] : [],
    required: true,
    gridCols: 1,
  },
  {
    name: "stateName",
    label: t("stateCreation.form.stateName"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("stateCreation.form.active"),
          type: "radio",
          options: [
            { label: t("stateCreation.status.active"), value: "1" },
            { label: t("stateCreation.status.inactive"), value: "2" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDeleted",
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
    name: "stateDescription",
    label: t("stateCreation.form.description"),
    type: "textarea",
    required: true,
    gridCols: 4,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("stateCreation.form.descriptionValidation"),
  },
];

export const getStatesTableColumns = (router, t) => [
  {
    header: t("stateCreation.columns.countryName"),
    accessor: "countryName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 capitalize">{row?.countryName}</div>
    ),
  },
  {
    header: t("stateCreation.columns.stateName"),
    accessor: "stateName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 capitalize">{row?.stateName}</div>
    ),
  },
  {
    header: t("stateCreation.columns.description"),
    accessor: "stateDescription",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 truncate" title={row?.stateDescription}>{row.stateDescription}</div>
    ),
  },
  {
    header: t("stateCreation.columns.active"),
    accessor: "isActive",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "active" : "inActive"}>
       ● {row.isActive ? t("stateCreation.status.active") : t("stateCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("stateCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/stateCreation/create?stateId=${row.id}`)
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
