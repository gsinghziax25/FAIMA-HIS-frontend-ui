import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("access")
export const getPatientForm = (isEditMode, parentMenuOptions, t) => [
  {
    name: "menuName",
    label: t("menus.form.menuName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "menuCode",
    label: t("menus.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "displayOrder",
    label: t("menus.form.displayOrder"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "menuUrl",
    label: t("menus.form.url"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "icon",
    label: t("menus.form.icon"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "parentMenuId",
    label: t("menus.form.parentMenu"),
    type: "select", // <-- changed from "text" to "select"
    gridCols: 1,
    options: parentMenuOptions, // <-- pass the mapped options
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("menus.form.active"),
          type: "radio",
          options: [
            { label: t("menus.status.active"), value: true },
            { label: t("menus.status.inactive"), value: false },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   defaultValue: false,
        //   options: [
        //     { label: "Yes", value: true },
        //     { label: "No", value: false },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
];
export const getMenuCreationTableColumns = (router, t) => [
  {
    header: t("menus.columns.menuName"),
    accessor: "menuName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (row.menuName ? `  ${row.menuName}` : ""),
  },
  {
    header: t("menus.columns.parentMenu"),
    accessor: "parentMenu",
    sortable: true,
    columnSearchable: true,
    render: (row) => row.parentMenu || "-",
  },
  // {
  //   header: "Child Menu",
  //   accessor: "childMenu",
  //   sortable: true,
  //   columnSearchable: true,
  //   render: (row) => (row.childMenu ? `  ${row.childMenu}` : ""),
  // },
  {
    header: t("menus.columns.displayOrder"),
    accessor: "displayOrder",
    sortable: true,
    render: (row) => <bdi>{row.displayOrder}</bdi>,
    // render: (row) => (row.subMenu ? `  ${row.subMenu}` : ""),
  },

  {
    header: t("menus.columns.url"),
    accessor: "url",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.menuUrl || "-"}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("menus.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row?.isActive ? "primary" : "dangerOutline"}>
        {row?.isActive ? t("menus.status.active") : t("menus.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("menus.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() => router.push(`/dashboard/menus/create?id=${row.id}`)}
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
