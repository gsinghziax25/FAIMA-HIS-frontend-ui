import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getTypeForm = (router, t) => [
  {
    header: t("inventoryType.columns.typeCode"),
    sortable: true,
    columnSearchable: true,
    accessor: "TypeCode",
    render: (row) => (
      <p>
        <bdi>{row.TypeCode}</bdi>
      </p>
    ),
  },
  {
    header: t("inventoryType.columns.typeName"),
    sortable: true,
    columnSearchable: true,
    accessor: "TypeName",
    render: (row) => <p>{row.TypeName}</p>,
  },
  {
    header: t("inventoryType.columns.groupName"),
    sortable: true,
    columnSearchable: true,
    accessor: "groupName",
    render: (row) => <p>{row.groupName}</p>,
  },
  {
    header: t("inventoryType.columns.description"),
    sortable: true,
    columnSearchable: true,
    accessor: "description",
    render: (row) => (
      <span className="block max-w-[200px] truncate" title={row.description}>
        {row.description}
      </span>
    ),
  },
  {
    header: t("inventoryType.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("inventoryType.status.active")
          : t("inventoryType.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("inventoryType.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryType/create?inventoryTypeId=${row.id}`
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
