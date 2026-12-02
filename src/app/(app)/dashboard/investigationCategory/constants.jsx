import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("lab")
export const getInvestigationCategoryForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("investigationCategory.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("investigationCategory.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "type",
    label: t("investigationCategory.form.type"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("investigationCategory.form.active"),
          type: "radio",
          options: [
            { label: t("investigationCategory.status.active"), value: "1" },
            { label: t("investigationCategory.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "0" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
];

export const getInvestigationCategoryTable = (router, t) => [
  {
    header: t("investigationCategory.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p><bdi>{row.code}</bdi></p>
        </div>
      </div>
    ),
  },
  {
    header: t("investigationCategory.columns.name"),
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
    header: t("investigationCategory.columns.type"),
    accessor: "type",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.type}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("investigationCategory.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("investigationCategory.status.active") : t("investigationCategory.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("investigationCategory.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/investigationCategory/create?investigationCategoryId=${row.id}`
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
