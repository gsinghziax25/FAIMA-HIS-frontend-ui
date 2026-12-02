import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const MODULE_TYPES = ["IPD", "ICU", "OT", "ED"];

export const LOCATION_FIELD_BY_MODULE = {
  IPD: "wardId",
  ICU: "wardId",
  OT: "theatreId",
  ED: "zoneId",
};

const LOCATION_I18N_KEY = { wardId: "ward", theatreId: "theatre", zoneId: "zone" };

const providerLabel = (p) => p?.name || p?.providerName || "-";
const locationLabel = (l) =>
  l?.name || l?.wardName || l?.theatreName || l?.zoneName || "-";


export const getNurseModuleFormValues = ({
  isEditMode,
  moduleType,
  onModuleChange,
  loadProviderOptions,
  loadLocationOptions,
  mappingData,
  t,
}) => {
  const locationField = LOCATION_FIELD_BY_MODULE[moduleType];
  const locKey = LOCATION_I18N_KEY[locationField];
  const savedLocationId = mappingData?.[locationField];

  return [
    {
      name: "providerId",
      label: t("nurseModuleMapping.form.provider"),
      placeholder: t("nurseModuleMapping.form.providerPlaceholder"),
      type: "asyncSelect",
      loadOptions: loadProviderOptions,
      getOptionValue: (p) => p.id,
      getOptionLabel: providerLabel,
      defaultOptions:
        isEditMode && mappingData
          ? [{ id: mappingData.providerId, name: mappingData.providerName }]
          : [],
      required: true,
      gridCols: 1,
    },
    {
      name: "moduleType",
      label: t("nurseModuleMapping.form.moduleType"),
      placeholder: t("nurseModuleMapping.form.moduleTypePlaceholder"),
      type: "select",
      options: MODULE_TYPES.map((m) => ({
        label: t(`nurseModuleMapping.modules.${m}`),
        value: m,
      })),
      onChange: (v) => onModuleChange(v?.target?.value ?? v?.value ?? v),
      required: true,
      gridCols: 1,
    },
    {
      name: locationField, // different name per module => field remounts, value resets
      label: t(`nurseModuleMapping.form.${locKey}`),
      placeholder: t(`nurseModuleMapping.form.${locKey}Placeholder`),
      type: "asyncSelect",
      loadOptions: loadLocationOptions,
      getOptionValue: (l) => l.id,
      getOptionLabel: locationLabel,
      defaultOptions: savedLocationId
        ? [{ id: savedLocationId, name: mappingData.locationName }]
        : [],
      required: true,
      gridCols: 1,
    },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("nurseModuleMapping.form.isActive"),
            type: "radio",
            options: [
              { label: t("nurseModuleMapping.status.active"), value: "1" },
              { label: t("nurseModuleMapping.status.inactive"), value: "2" },
            ],
            gridCols: 1,
          },
        ]
      : []),
  ];
};


export const getNurseModuleMappingTableColumns = ({ onEdit, t }) => [
  {
    header: t("nurseModuleMapping.columns.providerName"),
    accessor: "providerName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 capitalize">
        {row?.providerName || "-"}
      </div>
    ),
  },
  {
    header: t("nurseModuleMapping.columns.moduleType"),
    accessor: "moduleType",
    sortable: true,
    render: (row) => (
      <div className="text-sm leading-5">{row?.moduleType || "-"}</div>
    ),
  },
  {
    header: t("nurseModuleMapping.columns.locationName"),
    accessor: "locationName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.locationName || "-"}
      </div>
    ),
  },
  {
    header: t("nurseModuleMapping.columns.active"),
    accessor: "isActive",
    sortable: true,
    columnSearchable: false,
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "active" : "inActive"}>
        ● {row.isActive
          ? t("nurseModuleMapping.status.active")
          : t("nurseModuleMapping.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("nurseModuleMapping.columns.action"),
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