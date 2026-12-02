import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("org")
export const getEntityTableColumns = (router, t) => [
  {
    header: t("tenant.columns.tenantName"),
    accessor: "tenantName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.tenantName}</p>,
  },

  {
    header: t("tenant.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("tenant.status.active") : t("tenant.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("tenant.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() => router.push(`/dashboard/tenant/create?id=${row.id}`)}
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

export const getTenantForm = (isEditMode, t) => [
  {
    name: "tenantName",
    label: t("tenant.form.tenantName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("tenant.form.active"),
          type: "radio",
          options: [
            { label: t("tenant.status.active"), value: true },
            { label: t("tenant.status.inactive"), value: false },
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
