import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("access")
export const getConfigmasterFormFields = (isEditMode, configMasterOptions, t) => [
  {
    name: "configMasterId",
    label: t("configSettingCreation.form.configMaster"),
    type: "select",
    options: configMasterOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "prefix",
    label: t("configSettingCreation.form.prefix"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "sufix",
    label: t("configSettingCreation.form.suffix"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "beginFrom",
    label: t("configSettingCreation.form.beginFrom"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "codeLength",
    label: t("configSettingCreation.form.codeLength"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "isPrefillZero",
    label: t("configSettingCreation.form.prefillZero"),
    type: "radio",
    defaultValue: "1",
    options: [
      { label: t("common.yes"), value: "1" },
      { label: t("common.no"), value: "0" },
    ],
    gridCols: 1,
  },
  {
    name: "startDate",
    label: t("configSettingCreation.form.startDate"),
    type: "date",
    required: true,
    gridCols: 1,
  },
  {
    name: "endDate",
    label: t("configSettingCreation.form.endDate"),
    type: "date",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("configSettingCreation.form.active"),
          type: "radio",
          defaultValue: "1",
          options: [
            { label: t("configSettingCreation.status.active"), value: "1" },
            { label: t("configSettingCreation.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   defaultValue: "2",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "2" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
];

export const getConfigSettingsTable = (router, t) => [
  {
    header: t("configSettingCreation.columns.configMaster"),
    accessor: "configMaster",
    sortable: true,
    render: (row) => <div className="text-sm">{row.configMaster}</div>,
  },
  {
    header: t("configSettingCreation.columns.prefix"),
    accessor: "prefix",
    sortable: true,
    render: (row) => <bdi>{row.prefix}</bdi>,
  },
  {
    header: t("configSettingCreation.columns.suffix"),
    accessor: "suffix",
    sortable: true,
    render: (row) => <bdi>{row.suffix}</bdi>,
  },
  {
    header: t("configSettingCreation.columns.beginFrom"),
    accessor: "beginFrom",
    render: (row) => <bdi>{row.beginFrom}</bdi>,
  },
  {
    header: t("configSettingCreation.columns.codeLength"),
    accessor: "codeLength",
    render: (row) => <bdi>{row.codeLength}</bdi>,
  },
  {
    header: t("configSettingCreation.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("configSettingCreation.status.active") : t("configSettingCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("configSettingCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/configSettingCreation/create?configSettingsId=${row.id}`
            )
          }
          className="cursor-pointer hover:scale-110 transition"
          title={t("common.edit")}
          aria-label={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
