import { FiEdit } from "react-icons/fi";

// `t` = useT("stock")
export const getDirectEmergencyPOTable = (router, t) => [
  {
    header: t("directEmergencyPO.columns.poNumber"),
    accessor: "opVisitName",
    sortable: true,
    columnSearchable: true,
  },

  {
    header: t("directEmergencyPO.columns.poType"),
    accessor: "diagnosisName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("directEmergencyPO.columns.priority"),
    accessor: "diagnosisType",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("directEmergencyPO.columns.isPrimary"),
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
    header: t("directEmergencyPO.columns.action"),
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

export const getStockTransferCreationForm = (t) => [
  {
    name: "entityName",
    label: t("directEmergencyPO.form.poDate"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "tenantId",
    label: t("directEmergencyPO.form.poType"),
    type: "select",
    gridCols: 1,
    placeholder: t("directEmergencyPO.form.selectTenant"),
    required: true,
    // options: tenantOptions,
  },
  {
    name: "entityType",
    label: t("directEmergencyPO.form.vendor"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("directEmergencyPO.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("directEmergencyPO.form.department"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("directEmergencyPO.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("directEmergencyPO.form.priority"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("directEmergencyPO.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("directEmergencyPO.form.expectedDelivery"),
    type: "date",
    required: true,
    gridCols: 1,
    placeholder: t("directEmergencyPO.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("directEmergencyPO.form.paymentTerms"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("directEmergencyPO.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("directEmergencyPO.form.approvingAuthority"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("directEmergencyPO.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("directEmergencyPO.form.emergencyReason"),
    type: "text",
    required: true,
    gridCols: 2,
    placeholder: t("directEmergencyPO.form.enterEntityType"),
  },

  // {
  //   name: "isDelete",
  //   label: "Delete",
  //   type: "radio",
  //   options: [
  //     { label: "Yes", value: true },
  //     { label: "No", value: false },
  //   ],
  //   gridCols: 1,
  // },
  //   ]
  // : []),
];
