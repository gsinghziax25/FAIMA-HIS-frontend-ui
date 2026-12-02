import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("org")
export const getEntitytTableColumns = (router, t) => [
  {
    header: t("entity.columns.entityName"),
    accessor: "entityName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.entityName}</p>,
  },
  {
    header: t("entity.columns.tenant"),
    accessor: "tenantName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.tenantName || "-"}</p>,
  },
  {
    header: t("entity.columns.entityType"),
    accessor: "entityType",
    sortable: true,
    render: (row) => <p className="max-w-87.5 leading-5">{row.entityType}</p>,
  },
  {
    header: t("entity.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("entity.status.active") : t("entity.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("entity.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() => router.push(`/dashboard/entity/create?id=${row.id}`)}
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

export const getEntityCreationForm = (isEditMode, tenantOptions, t) => [
  {
    name: "entityName",
    label: t("entity.form.entityName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "tenantId",
    label: t("entity.form.tenant"),
    type: "select",
    gridCols: 1,
    placeholder: t("entity.form.tenantPlaceholder"),
    required: true,
    options: tenantOptions,
  },
  {
    name: "entityType",
    label: t("entity.form.entityType"),
    type: "text",
    required: true,
    gridCols: 1,
    placeholder: t("entity.form.entityTypePlaceholder"),
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("entity.form.active"),
          type: "radio",
          options: [
            { label: t("entity.status.active"), value: true },
            { label: t("entity.status.inactive"), value: false },
          ],
          gridCols: 1,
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
      ]
    : []),
];
