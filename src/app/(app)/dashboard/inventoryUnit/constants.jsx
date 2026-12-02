import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getInventoryUnitForm = (router, t) => [
  {
    header: t("inventoryUnit.columns.unitCode"),
    sortable: true,
    columnSearchable: true,
    accessor: "UnitCode",
    render: (row) => (
      <p>
        <bdi>{row.UnitCode}</bdi>
      </p>
    ),
  },
  {
    header: t("inventoryUnit.columns.unitName"),
    sortable: true,
    columnSearchable: true,
    accessor: "UnitName",
    render: (row) => <p>{row.UnitName}</p>,
  },
  {
    header: t("inventoryUnit.columns.description"),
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
    header: t("inventoryUnit.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("inventoryUnit.status.active")
          : t("inventoryUnit.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("inventoryUnit.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryUnit/create?inventoryUnitId=${row.id}`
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
