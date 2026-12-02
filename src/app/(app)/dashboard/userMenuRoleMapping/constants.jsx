import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

export const userMenuRolemappingTable = (router, t) => [
  {
    header: t("userMenuRoleMapping.columns.srNo"),
    accessor: "srNo",
  },
  {
    header: t("userMenuRoleMapping.columns.userName"),
    accessor: "userName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("userMenuRoleMapping.columns.role"),
    accessor: "roleName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("userMenuRoleMapping.columns.menus"),
    accessor: "menusSearch",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 py-1.5">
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
    header: t("userMenuRoleMapping.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/userMenuRoleMapping/create?userId=${row.userId}&roleId=${row.roleId}`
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
