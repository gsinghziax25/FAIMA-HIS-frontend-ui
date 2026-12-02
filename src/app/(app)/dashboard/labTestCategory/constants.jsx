import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("lab")
export const getLabTestCategoryForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("testCategory.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("testCategory.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "type",
    label: t("testCategory.form.type"),
    type: "text",
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("testCategory.form.active"),
          type: "radio",
          options: [
            { label: t("testCategory.status.active"), value: "1" },
            { label: t("testCategory.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getLabTestCategoryTable = (router, t) => [
  {
    header: t("testCategory.columns.code"),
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
    header: t("testCategory.columns.name"),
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
    header: t("testCategory.columns.type"),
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
    header: t("testCategory.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("testCategory.status.active")
          : t("testCategory.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("testCategory.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/labTestCategory/create?labTestCategoryId=${row.id}`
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
