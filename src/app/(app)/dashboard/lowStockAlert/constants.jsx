import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("stock")
export const getLowStockAlertTable = (router, t) => [
  {
    header: t("lowStockAlert.legacy.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.code}</div>
    ),
  },
  {
    header: t("lowStockAlert.legacy.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.name}</div>
    ),
  },
  {
    header: t("lowStockAlert.legacy.colorCode"),
    accessor: "colorCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row.colorCode}</div>
    ),
  },
  {
    header: t("lowStockAlert.legacy.duration"),
    accessor: "defaultDurationMinutes",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row.defaultDurationMinutes}
      </div>
    ),
  },
  {
    header: t("lowStockAlert.legacy.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("lowStockAlert.legacy.active") : t("lowStockAlert.legacy.inactive")}
      </Button>
    ),
  },
  {
    header: t("common.actions"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/appointmentTypeCreation/create?appointmentType=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110"
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
