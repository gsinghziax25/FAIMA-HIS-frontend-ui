import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getCountryFormvalues = (isEditMode, t) => [
  {
    name: "countryName",
    label: t("countryCreation.form.countryName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "countryDescription",
    label: t("countryCreation.form.description"),
    type: "textarea",
    required: true,
    gridCols: 2,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("countryCreation.form.descriptionValidation"),
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("countryCreation.form.active"),
          type: "radio",
          options: [
            { label: t("countryCreation.status.active"), value: "1" },
            { label: t("countryCreation.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDeleted",
        //   label: "Delete",
        //   type: "radio",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "0" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
];

export const getCountryTablecolumns = (router, t) => [
  {
    header: t("countryCreation.columns.countryName"),
    accessor: "countryName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5" >
       <p className="text-sm leading-5 capitalize" title={row?.countryName || "-"}> {row?.countryName || "-"}</p>
      </div>
    ),
  },
  {
    header: t("countryCreation.columns.countryDescription"),
    accessor: "countryDescription",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5">
       <p className="text-sm leading-5 truncate" title={row.countryDescription || "-"}> {row.countryDescription || "-"}</p>
      </div>
    ),
  },
  {
    header: t("countryCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "active" : "inActive"}>
       ● {row.isActive ? t("countryCreation.status.active") : t("countryCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("countryCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/countryCreation/create?countryId=${row.id}`)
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
