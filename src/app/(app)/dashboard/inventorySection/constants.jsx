import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getSectionForm = (router, toggleUserStatus, dispatch, t) => [
  {
    header: t("inventorySection.columns.sectionCode"),
    accessor: "sectionCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p><bdi>{row.sectionCode}</bdi></p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventorySection.columns.sectionName"),
    sortable: true,
    columnSearchable: true,
    accessor: "sectionName",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.sectionName || "-"}
      </div>
    ),
  },

  {
    header: t("inventorySection.columns.description"),
    sortable: true,
    columnSearchable: true,
    accessor: "description",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.description || "-"}
      </div>
    ),
  },

  {
    header: t("inventorySection.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "primary" : "dangerOutline"}
        onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isActive ? t("inventorySection.status.active") : t("inventorySection.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventorySection.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventorySection/create?inventorySectionId=${row.id}`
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
