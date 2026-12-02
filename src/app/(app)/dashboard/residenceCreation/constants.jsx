import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const getResidentFormvalues = (isEditMode, t) => [
  {
    name: "residencyName",
    label: t("residenceCreation.form.residenceName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "category",
    label: t("residenceCreation.form.category"),
    type: "select",
    required: false,
    gridCols: 1,
    placeholder: t("residenceCreation.form.categoryPlaceholder"),
    options: ["Citizen", "Resident", "GccNational", "Visitor", "Pilgrim", "Unknown"].map((value) => ({
      value,
      label: t(`residenceCreation.categories.${value}`),
    })),
  },
  {
    name: "residencyDescription",
    label: t("residenceCreation.form.description"),
    type: "textarea",
    required: true,
    gridCols: 2,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("residenceCreation.form.descriptionValidation"),
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("residenceCreation.form.active"),
          type: "radio",
          options: [
            { label: t("residenceCreation.status.active"), value: "1" },
            { label: t("residenceCreation.status.inactive"), value: "2" },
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
];

export const getResidenceTablecolumns = (router, t) => [
  {
    header: t("residenceCreation.columns.residenceName"),
    accessor: "residenceName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 capitalize">{row?.residenceName}</div>
    ),
  },
  {
    header: t("residenceCreation.columns.description"),
    accessor: "residenceDescription",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-90" >
        <p className="text-sm leading-5 truncate w-full" title={row.residenceDescription}>{row.residenceDescription}</p>
      </div>
    ),
  },
  {
    header: t("residenceCreation.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "active" : "inActive"}>
       ● {row.isActive ? t("residenceCreation.status.active") : t("residenceCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("residenceCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/residenceCreation/create?residenceId=${row.id}`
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
