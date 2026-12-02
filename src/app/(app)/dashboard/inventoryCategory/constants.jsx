import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getCategoryFields = (isEditMode, inventoryCategory, t) => [
  {
    name: "inventoryCategoryName",
    label: t("inventoryCategory.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "inventoryCategoryCode",
    label: t("inventoryCategory.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          type: "radio",
          defaultValue: isEditMode
            ? inventoryCategory?.data?.isActive
              ? "1"
              : "0"
            : "1",
          options: [
            { label: t("inventoryCategory.status.active"), value: "1" },
            { label: t("inventoryCategory.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),

  {
    name: "description",
    label: t("inventoryCategory.form.description"),
    type: "textarea",
    required: false,
    gridCols: 4,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("inventoryCategory.form.descriptionError"),
  },
];

export const getCategoryTableList = (router, t) => [
  {
    header: t("inventoryCategory.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.code}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryCategory.columns.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.name}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryCategory.columns.description"),
    accessor: "description",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.description || "-"}
      </div>
    ),
  },
  {
    header: t("inventoryCategory.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("inventoryCategory.status.active")
          : t("inventoryCategory.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventoryCategory.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryCategory/create?inventoryCategoryId=${row.id}`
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
