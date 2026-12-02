import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getInventoryBatchTableList = (router, t) => [
  {
    header: t("inventoryItemBatch.columns.batchNo"),
    accessor: "batchNo",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.batchNo ? <bdi>{row.batchNo}</bdi> : "-"}
      </div>
    ),
  },
  {
    header: t("inventoryItemBatch.columns.itemName"),
    accessor: "itemName",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.itemName || "-"}
      </div>
    ),
  },

  {
    header: t("inventoryItemBatch.columns.mrp"),
    accessor: "mrp",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.mrp}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryItemBatch.columns.availableQty"),
    accessor: "availableQty",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.availableQty}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryItemBatch.columns.purchaseRate"),
    accessor: "purchaseRate",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.purchaseRate ? <bdi>{row.purchaseRate}</bdi> : "-"}
      </div>
    ),
  },

  {
    header: t("inventoryItemBatch.columns.manufactureDate"),
    accessor: "manufactureDate",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.manufactureDate ? <bdi>{row.manufactureDate}</bdi> : "-"}
      </div>
    ),
  },

  {
    header: t("inventoryItemBatch.columns.expiryDate"),
    accessor: "expiryDate",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.expiryDate ? <bdi>{row.expiryDate}</bdi> : "-"}
      </div>
    ),
  },

  {
    header: t("inventoryItemBatch.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("inventoryItemBatch.status.active")
          : t("inventoryItemBatch.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventoryItemBatch.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryItemBatch/create?inventoryItemBatchId=${row.id}`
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

export const getInventoryBatchForm = (isEditMode, itemOptions, t) => [
  {
    name: "itemId",
    label: t("inventoryItemBatch.form.itemId"),
    type: "select",
    required: true,
    options: itemOptions,
    gridCols: 1,
  },
  // Batch No
  {
    name: "batchNo",
    label: t("inventoryItemBatch.form.batchNo"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  // Manufacture Date
  {
    name: "manufactureDate",
    label: t("inventoryItemBatch.form.manufactureDate"),
    type: "date",
    required: true,
    gridCols: 1,
  },
  // Expiry Date
  {
    name: "expiryDate",
    label: t("inventoryItemBatch.form.expiryDate"),
    type: "date",
    required: true,
    gridCols: 1,
  },
  // Purchase Rate
  {
    name: "purchaseRate",
    label: t("inventoryItemBatch.form.purchaseRate"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  // MRP
  {
    name: "mrp",
    label: t("inventoryItemBatch.form.mrp"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  // GST Percent
  {
    name: "gstPercent",
    label: t("inventoryItemBatch.form.gstPercent"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  // Available Qty
  {
    name: "availableQty",
    label: t("inventoryItemBatch.form.availableQty"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  // Is Expired
  // {
  //   name: "isExpired",
  //   label: t("inventoryItemBatch.form.isExpired"),
  //   type: "radio",
  //   options: [
  //     { label: t("common.yes"), value: "1" },
  //     { label: t("common.no"), value: "0" },
  //   ],
  //   gridCols: 1,
  // },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          type: "radio",
          options: [
            { label: t("inventoryItemBatch.status.active"), value: "1" },
            { label: t("inventoryItemBatch.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "2" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),

  // {
  //   name: "description",
  //   label: "Description",
  //   type: "textarea",
  //   required: false,
  //   gridCols: 4,
  // },
];
