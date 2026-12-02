import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("service")
export const getResourceFormvalues = (isEditMode, resourceTypeOptions, t) => [
  {
    name: "resourceCode",
    label: t("resourceMapper.form.resourceCode"),
    type: "text",
    required: true,
    gridCols: 1,
    placeholder: t("resourceMapper.form.resourceCodePlaceholder"),
  },
  {
    name: "resourceName",
    label: t("resourceMapper.form.resourceName"),
    type: "text",
    required: true,
    gridCols: 1,
    placeholder: t("resourceMapper.form.resourceNamePlaceholder"),
  },
  {
    name: "resourceTypeId",
    label: t("resourceMapper.form.resourceType"),
    type: "select",
    required: true,
    gridCols: 1,
    options: resourceTypeOptions,
    placeholder: t("resourceMapper.form.resourceTypePlaceholder"),
  },
  {
    name: "description",
    label: t("resourceMapper.form.description"),
    type: "textarea",
    required: false,
    gridCols: 2,
    placeholder: t("resourceMapper.form.descriptionPlaceholder"),
    minLength: 0,
    maxLength: 250,
    validationMessage: t("resourceMapper.form.descriptionValidation"),
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("resourceMapper.form.isActive"),
          type: "radio",
          required: true,
          gridCols: 1,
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
        //   options: [
        //     { label: "Yes", value: "yes" },
        //     { label: "No", value: "no" },
        //   ],
        // },
      ]
    : []),
];

export const getResourceMappingTable = (router, t) => [
  {
    header: t("resourceMapper.columns.resourceCode"),
    accessor: "resourceCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p><bdi>{row.resourceCode || "-"}</bdi></p>,
  },
  {
    header: t("resourceMapper.columns.resourceName"),
    accessor: "resourceName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.resourceName || "-"}</p>,
  },
  {
    header: t("resourceMapper.columns.resourceType"),
    accessor: "resourceType",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.resourceType}</p>,
  },
  {
    header: t("resourceMapper.columns.description"),
    accessor: "description",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <p className="text-sm text-gray-600 max-w-sm">{row.description || "-"}</p>
    ),
  },
  {
    header: t("resourceMapper.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("resourceMapper.status.active") : t("resourceMapper.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("resourceMapper.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/resourceMapper/create?id=${row.id}`)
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
