import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getStockTypeForm = (isEditMode, t) => [
  {
    name: "stockTypeCode",
    label: t("inventoryStockType.form.stockTypeCode"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "stockTypeName",
    label: t("inventoryStockType.form.stockTypeName"),
    type: "text",
    gridCols: 1,
    required: true,
  },

  {
    name: "isExpirable",
    type: "radio",
    options: [
      { label: t("inventoryStockType.form.expirable"), value: "1" },
      { label: t("inventoryStockType.form.nonExpirable"), value: "0" },
    ],
    gridCols: 1,
  },

  {
    name: "isReusable",
    type: "radio",
    options: [
      { label: t("inventoryStockType.form.reusable"), value: "1" },
      { label: t("inventoryStockType.form.nonReusable"), value: "0" },
    ],
    gridCols: 1,
  },
  {
    name: "description",
    label: t("inventoryStockType.form.description"),
    type: "text",
    gridCols: 2,
    minLength: 0,
    maxLength: 0,
    validationMessage: t("inventoryStockType.form.descriptionValidation"),
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          type: "radio",
          options: [
            { label: t("inventoryStockType.status.active"), value: "1" },
            { label: t("inventoryStockType.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getStockTypeTable = (router, t) => [
  {
    header: t("inventoryStockType.columns.stockTypeCode"),
    sortable: true,
    columnSearchable: true,
    accessor: "stockTypeCode",
    render: (row) => <p><bdi>{row.stockTypeCode}</bdi></p>,
  },
  {
    header: t("inventoryStockType.columns.stockTypeName"),
    sortable: true,
    columnSearchable: true,
    accessor: "stockTypeName",
    render: (row) => <p>{row.stockTypeName}</p>,
  },
  {
    header: t("inventoryStockType.columns.description"),
    sortable: true,
    columnSearchable: true,
    accessor: "description",
    render: (row) => <p>{row.description}</p>,
  },
  {
    header: t("inventoryStockType.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("inventoryStockType.status.active") : t("inventoryStockType.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("inventoryStockType.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryStockType/create?inventoryStockTypeId=${row.id}`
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
