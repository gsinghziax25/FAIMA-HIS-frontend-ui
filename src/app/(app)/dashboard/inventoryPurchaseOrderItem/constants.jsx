import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getPurchaseOrderItemTable = (router, t) => [
  {
    header: t("inventoryPurchaseOrderItem.columns.purchaseOrderName"),
    accessor: "purchaseOrderName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.purchaseOrderName}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryPurchaseOrderItem.columns.itemName"),
    accessor: "itemName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.itemName}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryPurchaseOrderItem.columns.quantity"),
    accessor: "quantity",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        <bdi>{row.quantity || "-"}</bdi>
      </div>
    ),
  },

  {
    header: t("inventoryPurchaseOrderItem.columns.purchaseRate"),
    accessor: "purchaseRate",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        <bdi>{row.purchaseRate || "-"}</bdi>
      </div>
    ),
  },

  {
    header: t("inventoryPurchaseOrderItem.columns.gstPercentage"),
    accessor: "gstPercentage",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        <bdi>{row.gstPercentage || "-"}</bdi>
      </div>
    ),
  },

  {
    header: t("inventoryPurchaseOrderItem.columns.amount"),
    accessor: "amount",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        <bdi>{row.amount || "-"}</bdi>
      </div>
    ),
  },

  {
    header: t("inventoryPurchaseOrderItem.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("inventoryPurchaseOrderItem.status.active")
          : t("inventoryPurchaseOrderItem.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventoryPurchaseOrderItem.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryPurchaseOrderItem/create?inventoryPurchaseOrderItemId=${row.id}`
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
