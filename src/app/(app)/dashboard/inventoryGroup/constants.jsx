import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getGroupFormFields = (isEditMode, t) => [
  {
    name: "inventoryGroupName",
    label: t("inventoryGroup.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "inventoryGroupCode",
    label: t("inventoryGroup.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          type: "radio",
          options: [
            { label: t("inventoryGroup.status.active"), value: "1" },
            { label: t("inventoryGroup.status.inactive"), value: "0" },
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

  {
    name: "description",
    label: t("inventoryGroup.form.description"),
    type: "textarea",
    required: false,
    gridCols: 4,
    minLength: 0,
    maxLength: 0,
    validationMessage: t("inventoryGroup.form.descriptionValidation"),
  },
];

export const groupTableList = (router, toggleUserStatus, dispatch, t) => [
  {
    header: t("inventoryGroup.columns.code"),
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
    header: t("inventoryGroup.columns.name"),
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
    header: t("inventoryGroup.columns.description"),
    accessor: "description",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.description || "-"}
      </div>
    ),
  },
  {
    header: t("inventoryGroup.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "primary" : "dangerOutline"}
        onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isActive
          ? t("inventoryGroup.status.active")
          : t("inventoryGroup.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventoryGroup.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryGroup/create?inventoryGroupId=${row.id}`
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
