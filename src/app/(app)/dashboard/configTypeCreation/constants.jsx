import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("access")
export const getConfigTypetableColumns = (router, t) => [
  {
    header: t("configTypeCreation.columns.configType"),
    accessor: "configType",
    sortable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.configType}</div>
    ),
  },
  {
    header: t("configTypeCreation.columns.configDescription"),
    accessor: "configDescription",
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row.configDescription}
      </div>
    ),
  },
  {
    header: t("configTypeCreation.columns.isDelegation"),
    accessor: "isDelegation",
    render: (row) => (
      <div
        className={`max-w-87.5 text-md leading-5 font-medium ${
          row?.isDelegation ? "text-green-600" : "text-gray-600"
        }`}
      >
        {row?.isDelegation ? t("common.yes") : t("common.no")}
      </div>
    ),
  },

  {
    header: t("configTypeCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "success" : "inActive"}
        className={row.isActive ? "text-green-500" : "text-red-500"}
      >
        ● {row.isActive ? t("configTypeCreation.status.active") : t("configTypeCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("configTypeCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/configTypeCreation/create?configTypeId=${row.id}`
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

export const getConfigTypeForm = (isEditMode, t) => [
  {
    name: "configTypeName",
    label: t("configTypeCreation.form.configTypeName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "configTypeDisplayName",
    label: t("configTypeCreation.form.displayName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "configTypeDescription",
    label: t("configTypeCreation.form.description"),
    type: "textarea",
    required: false,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("configTypeCreation.form.descriptionInvalid"),
    gridCols: 2,
  },
  {
    name: "isDelegation",
    label: t("configTypeCreation.form.delegation"),
    type: "radio",
    options: [
      { label: t("common.yes"), value: "1" },
      { label: t("common.no"), value: "0" },
    ],
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("configTypeCreation.form.active"),
          type: "radio",
          options: [
            { label: t("configTypeCreation.status.active"), value: "1" },
            { label: t("configTypeCreation.status.inactive"), value: "0" },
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
