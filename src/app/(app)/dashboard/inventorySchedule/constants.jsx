import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getInventoryScheduledForm = (
  router,
  t,
  dispatch,
  toggleUserStatus
) => [
  {
    header: t("inventorySchedule.columns.scheduleName"),
    sortable: true,
    columnSearchable: true,
    accessor: "scheduleName",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.scheduleName || "-"}
      </div>
    ),
  },

  {
    header: t("inventorySchedule.columns.description"),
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
    header: t("inventorySchedule.columns.maxIssueDays"),
    sortable: true,
    columnSearchable: true,
    accessor: "maxIssueDays",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.maxIssueDays ? <bdi>{row.maxIssueDays}</bdi> : "-"}
      </div>
    ),
  },

  {
    header: t("inventorySchedule.columns.maxQuantityPerPrescription"),
    sortable: true,
    columnSearchable: true,
    accessor: "maxQuantityPerPrescription",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.maxQuantityPerPrescription ? (
          <bdi>{row.maxQuantityPerPrescription}</bdi>
        ) : (
          "-"
        )}
      </div>
    ),
  },

  {
    header: t("inventorySchedule.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "primary" : "dangerOutline"}
        onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isActive
          ? t("inventorySchedule.status.active")
          : t("inventorySchedule.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventorySchedule.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventorySchedule/create?inventoryScheduleId=${row.id}`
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
