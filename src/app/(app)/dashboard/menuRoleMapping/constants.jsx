import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const menuRoleMappingTableColumns = (router, t) => [
  {
    header: t("menuRoleMapping.columns.srNo"),
    accessor: "srNo",
    sortable: true,
  },
  {
    header: t("menuRoleMapping.columns.role"),
    accessor: "roleName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("menuRoleMapping.columns.menus"),
    accessor: "menusSearch",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5 py-1.5">
        {row.menus.length > 0 ? row.menus.join(", ") : "-"}
      </div>
    ),
  },
  // {
  //   header: "Active",
  //   accessor: "isActive",

  //   render: (row) => (
  //     <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
  //       {row.isActive ? "Active" : "Inactive"}
  //     </Button>
  //   ),
  // },
  {
    header: t("menuRoleMapping.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/menuRoleMapping/create?roleId=${row.roleId}`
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
