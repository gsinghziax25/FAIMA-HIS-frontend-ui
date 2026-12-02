import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getItemVendorTable = (router, t) => [
  {
    header: t("inventoryItemVendor.columns.vendorName"),
    accessor: "vendorName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.vendorName || "-"}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryItemVendor.columns.itemName"),
    accessor: "itemName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.itemName || "-"}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryItemVendor.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("inventoryItemVendor.status.active") : t("inventoryItemVendor.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("inventoryItemVendor.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryItemVendor/create?inventoryItemVendorId=${row.id}`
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

export const getItemVendorForm = (
  isEditMode,
  itemOptions,
  vendorOptions,
  t
) => [
  {
    name: "itemId",
    label: t("inventoryItemVendor.form.item"),
    type: "select",
    required: true,
    options: itemOptions,
    gridCols: 1,
  },

  {
    name: "vendorId",
    label: t("inventoryItemVendor.form.vendor"),
    type: "select",
    required: true,
    options: vendorOptions,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          type: "radio",
          options: [
            { label: t("inventoryItemVendor.status.active"), value: "1" },
            { label: t("inventoryItemVendor.status.inactive"), value: "0" },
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
