import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("access")
export const getConfigCreationTableColumns = (router, t) => [
  {
    header: t("configCreation.columns.configName"),
    accessor: "configName",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.configName}</div>
    ),
  },
  {
    header: t("configCreation.columns.configType"),
    accessor: "configType",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.configType}</div>
    ),
  },
  {
    header: t("configCreation.columns.configDescription"),
    accessor: "configDescription",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row.configDescription}
      </div>
    ),
  },
  {
    header: t("configCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("configCreation.status.active")
          : t("configCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("configCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/configCreation/create?configId=${row.id}`)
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

// `t` = useT("access")
export const getConfigCreationForm = (configTypeOptions, isEditMode, t) => [
  {
    name: "configName",
    label: t("configCreation.form.configName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "configType",
    label: t("configCreation.form.configType"),
    type: "select",
    options: configTypeOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "isMaster",
    label: t("configCreation.form.isMaster"),
    type: "radio",
    defaultValue: true,
    options: [
      { label: t("common.yes"), value: true },
      { label: t("common.no"), value: false },
    ],
    gridCols: 1,
  },
  {
    name: "isAccount",
    label: t("configCreation.form.isAccount"),
    type: "radio",
    defaultValue: true,
    options: [
      { label: t("common.yes"), value: true },
      { label: t("common.no"), value: false },
    ],
    gridCols: 1,
  },
  {
    name: "isTran",
    label: t("configCreation.form.isTran"),
    type: "radio",
    defaultValue: true,
    options: [
      { label: t("common.yes"), value: true },
      { label: t("common.no"), value: false },
    ],
    gridCols: 1,
  },
  {
    name: "isPolicy",
    label: t("configCreation.form.isPolicy"),
    type: "radio",
    defaultValue: true,
    options: [
      { label: t("common.yes"), value: true },
      { label: t("common.no"), value: false },
    ],
    gridCols: 1,
  },
  {
    name: "isInventory",
    label: t("configCreation.form.isInventory"),
    type: "radio",
    defaultValue: true,
    options: [
      { label: t("common.yes"), value: true },
      { label: t("common.no"), value: false },
    ],
    gridCols: 1,
  },
  {
    name: "isReport",
    label: t("configCreation.form.isReport"),
    type: "radio",
    defaultValue: true,
    options: [
      { label: t("common.yes"), value: true },
      { label: t("common.no"), value: false },
    ],
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "active",
          label: t("configCreation.form.active"),
          type: "radio",
          defaultValue: true,
          options: [
            { label: t("configCreation.status.active"), value: true },
            { label: t("configCreation.status.inactive"), value: false },
          ],
          gridCols: 1,
        },
        // {
        //   name: "delete",
        //   label: "Delete",
        //   type: "radio",
        //   defaultValue: false,
        //   options: [
        //     { label: "Yes", value: true },
        //     { label: "No", value: false },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
  {
    name: "description",
    label: t("configCreation.form.description"),
    type: "textarea",
    required: false,
    gridCols: 2,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("configCreation.form.descriptionError"),
  },
];
