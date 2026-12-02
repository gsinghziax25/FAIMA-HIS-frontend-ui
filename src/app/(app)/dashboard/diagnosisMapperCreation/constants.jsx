import { FiEdit } from "react-icons/fi";

// `t` = useT("clinical")
export const diagnosisMapperForm = (
  visitOptions,
  diagnosisOptions,
  isEditMode,
  t
) => [
  {
    name: "visit",
    label: t("diagnosisMapperCreation.form.visit"),
    type: "select",
    required: true,
    gridCols: 1,
    options: visitOptions,
  },
  {
    name: "diagnosis",
    label: t("diagnosisMapperCreation.form.diagnosis"),
    type: "select",
    required: true,
    gridCols: 1,
    options: diagnosisOptions,
  },
  {
    name: "diagnosisType",
    label: t("diagnosisMapperCreation.form.diagnosisType"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "isPrimary",
    label: t("diagnosisMapperCreation.form.isPrimary"),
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
          label: t("diagnosisMapperCreation.form.isActive"),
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
];
export const getDiagnosisMasterTable = (router, t) => [
  {
    header: t("diagnosisMapperCreation.columns.visitName"),
    accessor: "opVisitName",
    sortable: true,
    columnSearchable: true,
  },

  {
    header: t("diagnosisMapperCreation.columns.diagnosisName"),
    accessor: "diagnosisName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("diagnosisMapperCreation.columns.diagnosisType"),
    accessor: "diagnosisType",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("diagnosisMapperCreation.columns.isPrimary"),
    accessor: "isPrimary",
    render: (row) => {
      return (
        <div className="flex gap-2">
          {row?.isPrimary === true ? t("common.yes") : t("common.no")}
        </div>
      );
    },
    sortable: true,
    columnSearchable: true,
  },

  {
    header: t("diagnosisMapperCreation.columns.action"),
    accessor: "action",
    render: (row) => {
      return (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/diagnosisMapperCreation/create?diagnosisMapperId=${row.id}`
              )
            }
            className="cursor-pointer transition hover:scale-110"
            title={t("common.edit")}
            aria-label={t("common.edit")}
          >
            <FiEdit className="w-5 h-5" />
          </button>
          {/* |

                    <button
                        // onClick={() => {
                        //     confirmDelete(() => {
                        //         console.log("Delete role mapping:", row.clinicTypeId);
                        //     });
                        // }}
                        className="cursor-pointer text-red-600 transition hover:scale-110"
                    >
                        <RiDeleteBin6Line className="w-5 h-5" />
                    </button> */}
        </div>
      );
    },
  },
];
