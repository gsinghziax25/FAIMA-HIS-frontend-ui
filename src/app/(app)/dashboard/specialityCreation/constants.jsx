import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("service")
export const getSpecialityForm = (
  isEditMode,
  loadDepartmentOptions,
  specialityByIdData,
  t
) => [
  // {
  //   name: "specialityCode",
  //   label: "Speciality Code",
  //   type: "text",
  //   required: true,
  //   gridCols: 1,
  // },
  {
    name: "specialityName",
    label: t("specialityCreation.form.specialityName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  // {
  //   name: "departmentId",
  //   label: "Select Department",
  //   type: "asyncSelect",
  //   loadOptions: loadDepartmentOptions,
  //   getOptionValue: (p) => p?.id,
  //   getOptionLabel: (p) => p?.name || "-",
  //   required: true,
  //   gridCols: 1
  // },
  {
    name: "isClinical",
    label: t("specialityCreation.form.isClinical"),
    type: "radio",
    required: true,
    gridCols: 1,
    defaultValue: "yes",
    options: [
      { label: t("common.yes"), value: "yes" },
      { label: t("common.no"), value: "no" },
    ],
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("specialityCreation.form.isActive"),
          type: "radio",
          required: true,
          gridCols: 1,
          defaultValue: "yes",
          options: [
            { label: t("common.yes"), value: "yes" },
            { label: t("common.no"), value: "no" },
          ],
        },
        // {
        //   name: "isDelete",
        //   label: "Is Delete",
        //   type: "radio",
        //   required: true,
        //   gridCols: 1,
        //   defaultValue: "no",
        //   options: [
        //     { label: "Yes", value: "yes" },
        //     { label: "No", value: "no" },
        //   ],
        // },
      ]
    : []),

  {
    name: "description",
    label: t("specialityCreation.form.description"),
    type: "textarea",
    required: true,
    gridCols: 3,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("specialityCreation.form.descriptionValidation"),
  },
];

export const getSpecialityTable = (router, t) => [
  {
    header: t("specialityCreation.columns.specialityCode"),
    accessor: "specialityCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.specialityCode}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("specialityCreation.columns.specialityName"),
    accessor: "specialityName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.specialityName}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("specialityCreation.columns.description"),
    accessor: "description",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div className="max-w-md">
          <p title={row.description} className="truncate">
            {row.description}
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("specialityCreation.columns.isClinical"),
    accessor: "isClinical",
    sortable: true,
    columnSearchable: true,
  },

  // ✅ Active column
  {
    header: t("specialityCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("specialityCreation.status.active") : t("specialityCreation.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("specialityCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/specialityCreation/create?taxId=${row.id}`)
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
          aria-label={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
        {/* |

                    <button
                        onClick={() => {
                            confirmDelete(() => {
                                // TODO: Add delete mutation when API is provided
                                console.log('Delete:', row.id);
                            });
                        }}
                        className="cursor-pointer text-red-600 transition hover:scale-110"
                    >
                        <RiDeleteBin6Line className="w-5 h-5" />
                    </button> */}
      </div>
    ),
  },
];
