import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getStockTableColumns = (router, t) => [
  {
    header: t("inventoryStock.columns.item"),
    sortable: true,
    columnSearchable: true,
    accessor: "itemName",
    render: (row) => <p>{row.itemName}</p>,
  },
  {
    header: t("inventoryStock.columns.batch"),
    sortable: true,
    columnSearchable: true,
    accessor: "batchName",
    render: (row) => <p>{row.batchName}</p>,
  },
  {
    header: t("inventoryStock.columns.section"),
    sortable: true,
    columnSearchable: true,
    accessor: "sectionName",
    render: (row) => <p>{row.sectionName}</p>,
  },
  {
    header: t("inventoryStock.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("inventoryStock.status.active") : t("inventoryStock.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("inventoryStock.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryStock/create?inventoryStockId=${row.id}`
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

export const getInventoryStockForm = (
  isEditMode,
  itemOptions,
  batchOptions,
  unitOptions,
  sectionOptions,
  t
) => [
  {
    name: "itemId",
    label: t("inventoryStock.form.item"),
    type: "select",
    options: itemOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "batchId",
    label: t("inventoryStock.form.batch"),
    type: "select",
    options: batchOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "unitId",
    label: t("inventoryStock.form.unit"),
    type: "select",
    options: unitOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "sectionId",
    label: t("inventoryStock.form.section"),
    type: "select",
    options: sectionOptions,
    required: true,
    gridCols: 1,
  },

  {
    name: "availableQty",
    label: t("inventoryStock.form.availableQty"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "reservedQty",
    label: t("inventoryStock.form.reservedQty"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "reorderLevel",
    label: t("inventoryStock.form.reorderLevel"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "minStock",
    label: t("inventoryStock.form.minStock"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "maxStock",
    label: t("inventoryStock.form.maxStock"),
    type: "number",
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          type: "radio",
          options: [
            { label: t("inventoryStock.status.active"), value: "1" },
            { label: t("inventoryStock.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];
