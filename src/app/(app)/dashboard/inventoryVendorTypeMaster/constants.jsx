import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getFormFields = (isEditMode, t) => [
  {
    name: "vendorTypeName",
    label: t("inventoryVendorTypeMaster.form.vendorTypeName"),
    type: "text",
    required: true,
    gridCols: 2,
  },
  {
    name: "vendorTypeCode",
    label: t("inventoryVendorTypeMaster.form.vendorTypeCode"),
    type: "text",
    required: true,
    gridCols: 2,
  },
  {
    name: "description",
    label: t("inventoryVendorTypeMaster.form.description"),
    type: "textarea",
    gridCols: 4,
    minLength: 0,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("inventoryVendorTypeMaster.form.active"),
          type: "radio",
          defaultValue: "1",
          options: [
            { label: t("inventoryVendorTypeMaster.status.active"), value: "1" },
            {
              label: t("inventoryVendorTypeMaster.status.inactive"),
              value: "0",
            },
          ],
          gridCols: 2,
        },
        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   defaultValue: "2",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "2" },
        //   ],
        //   gridCols: 2,
        // },
      ]
    : []),
];

export const getVendorTypeTable = (router, t) => [
  {
    header: t("inventoryVendorTypeMaster.columns.vendorTypeName"),
    accessor: "typeName",
    sortable: true,
    render: (row) => <span>{row.typeName}</span>,
  },
  {
    header: t("inventoryVendorTypeMaster.columns.vendorTypeCode"),
    accessor: "typeCode",
    render: (row) => <span>{row.typeCode}</span>,
  },
  {
    header: t("inventoryVendorTypeMaster.columns.description"),
    accessor: "description",
    render: (row) => (
      <span className="block max-w-[200px] truncate" title={row.description}>
        {row.description}
      </span>
    ),
  },
  {
    header: t("inventoryVendorTypeMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("inventoryVendorTypeMaster.status.active")
          : t("inventoryVendorTypeMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventoryVendorTypeMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        className="cursor-pointer transition hover:scale-110"
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() =>
          router.push(
            `/dashboard/inventoryVendorTypeMaster/create?inventoryVendorTypeMasterId=${row.id}`
          )
        }
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
