import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("org")
export const getPatientForm = (isEditMode, t) => [
  {
    name: "clinicTypeName",
    label: t("clinicTypeMaster.form.clinicTypeName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "clinicTypeCode",
    label: t("clinicTypeMaster.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("clinicTypeMaster.form.active"),
          type: "radio",
          options: [
            { label: t("clinicTypeMaster.status.active"), value: "1" },
            { label: t("clinicTypeMaster.status.inactive"), value: "2" },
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
    name: "description",
    label: t("clinicTypeMaster.form.description"),
    type: "textarea",
    required: true,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("clinicTypeMaster.form.descriptionValidation"),
    gridCols: 4,
  },
];

export const getClinicTypeMasterColumns = (router, t) => [
  {
    header: t("clinicTypeMaster.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => {
      return (
        <div className="max-w-87.5 text-sm leading-5">
          <bdi>{row.code}</bdi>
        </div>
      );
    },
  },
  {
    header: t("clinicTypeMaster.columns.clinicType"),
    accessor: "clinicTypeName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row.clinicTypeName}</div>
    ),
  },
  {
    header: t("clinicTypeMaster.columns.clinicDescription"),
    accessor: "clinicDescription",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row.clinicDescription}
      </div>
    ),
  },
  {
    header: t("clinicTypeMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("clinicTypeMaster.status.active")
          : t("clinicTypeMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("clinicTypeMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/clinicTypeMaster/create?clinicTypeId=${row.clinicTypeId}`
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
