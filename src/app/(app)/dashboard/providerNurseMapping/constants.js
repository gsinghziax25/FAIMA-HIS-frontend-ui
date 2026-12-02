import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";


const providerLabel = (p) => p?.name || p?.providerName || "-";

export const getProviderNurseMappingTableColumns = ({ onEdit, t }) => [
  {
    header: t("providerNurseMapping.columns.doctorName"),
    accessor: "doctorName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 capitalize">{row?.doctorName || "-"}</div>
    ),
  },
  {
    header: t("providerNurseMapping.columns.nurseName"),
    accessor: "nurseName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 capitalize">{row?.nurseName || "-"}</div>
    ),
  },
//   {
//     header: t("providerNurseMapping.columns.createdOn"),
//     accessor: "createdAt",
//     sortable: true,
//     render: (row) => <div className="text-sm leading-5">{row?.createdAt}</div>,
//   },
  {
    header: t("providerNurseMapping.columns.active"),
    accessor: "isActive",
    sortable: true,
    columnSearchable: false,
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "active" : "inActive"}>
        ● {row.isActive ? t("providerNurseMapping.status.active") : t("providerNurseMapping.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("providerNurseMapping.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() => onEdit(row)}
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

export const getProviderNurseFormValues = (
  isEditMode,
  loadDoctorOptions,
  loadNurseOptions,
  mappingData,
  t
) => [
  {
    name: "doctorId",
    label: t("providerNurseMapping.form.doctor"),
    placeholder: t("providerNurseMapping.form.doctorPlaceholder"),
    type: "asyncSelect",
    loadOptions: loadDoctorOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: providerLabel,
    defaultOptions:
      isEditMode && mappingData
        ? [{ id: mappingData.doctorId, name: mappingData.doctorName }]
        : [],
    required: true,
    gridCols: 1,
  },
  {
    name: "nurseId",
    label: t("providerNurseMapping.form.nurse"),
    placeholder: t("providerNurseMapping.form.nursePlaceholder"),
    type: "asyncSelect",
    loadOptions: loadNurseOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: providerLabel,
    defaultOptions:
      isEditMode && mappingData
        ? [{ id: mappingData.nurseId, name: mappingData.nurseName }]
        : [],
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("providerNurseMapping.form.isActive"),
          type: "radio",
          options: [
            { label: t("providerNurseMapping.status.active"), value: "1" },
            { label: t("providerNurseMapping.status.inactive"), value: "2" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];