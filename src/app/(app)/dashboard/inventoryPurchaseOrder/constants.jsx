import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

// `t` = useT("inventory")
export const getPurchaseOrderForm = (isEditMode, t) => [
  // Item dropdown
  {
    name: "poNumber",
    label: t("inventoryPurchaseOrder.form.poNumber"),
    type: "text",
    required: true,
    //   options: itemOptions,
    gridCols: 1,
  },
  // Batch No
  {
    name: "poDate",
    label: t("inventoryPurchaseOrder.form.poDate"),
    type: "date",
    required: true,
    gridCols: 1,
  },
  // Manufacture Date
  {
    name: "status",
    label: t("inventoryPurchaseOrder.form.status"),
    type: "select",
    required: true,
    gridCols: 1,
    options: [
      { label: t("inventoryPurchaseOrder.statusValue.pending"), value: "pending" },
      { label: t("inventoryPurchaseOrder.statusValue.approved"), value: "approved" },
    ],
  },
  // Expiry Date
  {
    name: "totalAmount",
    label: t("inventoryPurchaseOrder.form.totalAmount"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  // Purchase Rate
  {
    name: "discount",
    label: t("inventoryPurchaseOrder.form.discount"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  // MRP
  {
    name: "taxAmount",
    label: t("inventoryPurchaseOrder.form.taxAmount"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  // GST Percent
  {
    name: "netAmount",
    label: t("inventoryPurchaseOrder.form.netAmount"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "expectedDate",
    label: t("inventoryPurchaseOrder.form.expectedDate"),
    type: "date",
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          type: "radio",
          options: [
            { label: t("inventoryPurchaseOrder.status.active"), value: "1" },
            { label: t("inventoryPurchaseOrder.status.inactive"), value: "0" },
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
];

export const getPurchaseOrderTable = (
  toggleUserStatus,
  dispatch,
  router,
  t
) => [
  {
    header: t("inventoryPurchaseOrder.columns.poNumber"),
    accessor: "poNumber",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.poNumber}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryPurchaseOrder.columns.poDate"),
    accessor: "poDate",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.poDate}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryPurchaseOrder.columns.status"),
    accessor: "status",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.status
          ? t(`inventoryPurchaseOrder.statusValue.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })
          : "-"}
      </div>
    ),
  },

  {
    header: t("inventoryPurchaseOrder.columns.totalAmount"),
    accessor: "totalAmount",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        <bdi>{row.totalAmount || "-"}</bdi>
      </div>
    ),
  },

  {
    header: t("inventoryPurchaseOrder.columns.discount"),
    accessor: "discount",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        <bdi>{row.discount || "-"}</bdi>
      </div>
    ),
  },

  {
    header: t("inventoryPurchaseOrder.columns.taxAmount"),
    accessor: "taxAmount",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        <bdi>{row.taxAmount || "-"}</bdi>
      </div>
    ),
  },

  {
    header: t("inventoryPurchaseOrder.columns.netAmount"),
    accessor: "netAmount",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        <bdi>{row.netAmount || "-"}</bdi>
      </div>
    ),
  },

  {
    header: t("inventoryPurchaseOrder.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "primary" : "dangerOutline"}
        onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isActive
          ? t("inventoryPurchaseOrder.status.active")
          : t("inventoryPurchaseOrder.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventoryPurchaseOrder.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryPurchaseOrder/create?inventoryPurchaseOrderId=${row.id}`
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
