import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

// `t` = useT("provider")
export const getProviderPatientMappingColumns = (router, t) => [
  {
    header: t("providerPatientMapping.columns.patientName"),
    accessor: "patientName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.patientName || "-"}</p>,
  },

  {
    header: t("providerPatientMapping.columns.mrn"),
    accessor: "patientMRN",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.patientMRN ? <bdi>{row.patientMRN}</bdi> : "-"}</p>,
  },

  {
    header: t("providerPatientMapping.columns.provider"),
    accessor: "providerName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.providerName || "-"}</p>,
  },

  {
    header: t("providerPatientMapping.columns.providerType"),
    accessor: "providerType",
    sortable: true,
    columnSearchable: true,
    exactSearch: true,
    render: (row) => <p>{row.providerType || "-"}</p>,
  },

  {
    header: t("providerPatientMapping.columns.assignmentType"),
    accessor: "assignmentType",
    sortable: true,
    columnSearchable: true,
    exactSearch: true,
    render: (row) => (
      <p>
        {row.assignmentType
          ? t(`providerPatientMapping.assignmentType.${keySlug(row.assignmentType)}`, {
              defaultValue: row.assignmentType,
            })
          : "-"}
      </p>
    ),
  },

  {
    header: t("providerPatientMapping.columns.assignedDate"),
    accessor: "assignedDate",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.assignedDate ? <bdi>{row.assignedDate}</bdi> : "-"}</p>,
  },

  {
    header: t("providerPatientMapping.columns.createdOn"),
    accessor: "createdDate",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.createdDate ? <bdi>{row.createdDate}</bdi> : "-"}</p>,
  },

  // {
  //   header: "Status",
  //   accessor: "isActive",
  //   sortable: true,
  //   columnSearchable: true,
  //   exactSearch: true,
  //   render: (row) => (
  //     <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
  //       {row.activeText}
  //     </Button>
  //   ),
  // },

  {
    header: t("providerPatientMapping.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex justify-center py-1.5">
        <button
          title={t("common.edit")}
          aria-label={t("common.edit")}
          className="cursor-pointer transition hover:scale-110"
          onClick={() =>
            router.push(`/dashboard/providerPatientMapping/create?id=${row.id}`)
          }
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];

export const getProviderPatientMappingForm = (
  isEditMode,
  // providerTypeOptions,
  providerOptions,
  // patientOptions,
  assignmentTypeOptions,
  loadPatients,
  mappingData,
  handlePatientChange,
  t
) => [
  // {
  //   name: "providerType",
  //   label: "Provider Type",
  //   type: "select",
  //   required: true,
  //   gridCols: 1,
  //   options: providerTypeOptions,
  // },
  {
    name: "providerId",
    label: t("providerPatientMapping.form.provider"),
    type: "select",
    required: true,
    gridCols: 1,
    options: providerOptions,
    // selectedOption:
    //   isEditMode && mappingData
    //     ? { label: mappingData.providerName, value: mappingData.providerId }
    //     : undefined,
  },
  {
    name: "patientId",
    label: t("providerPatientMapping.form.patient"),
    type: "asyncSelect",
    loadOptions: loadPatients,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.patientName,
    required: true,
    onChange: handlePatientChange,
    gridCols: 1,
    defaultOptions:
      isEditMode && mappingData
        ? [{ id: mappingData.patientId, patientName: mappingData.patientName }] // ✅ matches accessors
        : [],
  },
  {
    name: "patientMRN",
    label: t("providerPatientMapping.form.patientMrn"),
    type: "readonly",
    required: true,
    gridCols: 1,
  },
  {
    name: "assignmentType",
    label: t("providerPatientMapping.form.assignmentType"),
    type: "select",
    required: true,
    gridCols: 1,
    options: assignmentTypeOptions,
  },
  {
    name: "notes",
    label: t("common.notes"),
    type: "textarea",
    required: false,
    gridCols: 3,
    maxLength: 500,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("providerPatientMapping.form.isActive"),
          type: "radio",
          required: true,
          gridCols: 1,
          options: [
            {
              label: t("common.yes"),
              value: "yes",
            },
            {
              label: t("common.no"),
              value: "no",
            },
          ],
        },
      ]
    : []),
];
