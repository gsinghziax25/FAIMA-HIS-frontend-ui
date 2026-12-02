import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("service")
export const getCommissionMapperTable = (router, t) => [
  {
    header: t("commissionMapperCreation.columns.commissionName"),
    accessor: "commissionName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("commissionMapperCreation.columns.subServiceName"),
    accessor: "subServiceName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("commissionMapperCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("commissionMapperCreation.status.active") : t("commissionMapperCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("commissionMapperCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/commissionMapperCreation/create?id=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
        {/* |
                    <button
                        onClick={() => {
                            confirmDelete(() => {
                                // TODO: Add delete mutation
                                console.log('Delete:', row.id);
                            });
                        }}
                        className="cursor-pointer text-red-600 transition hover:scale-110"
                    >
                        <RiDeleteBin6Line className="w-5 h-5" />
                    </button> */}
      </div>
    ),
  },
];
