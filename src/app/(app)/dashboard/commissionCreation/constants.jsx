import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("service")
export const getCommisssionTable = (router, t) => [
  {
    header: t("commissionCreation.columns.name"),
    accessor: "commissionName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.commissionName}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("commissionCreation.columns.rate"),
    accessor: "commissionRate",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.commissionType === 1 ? row.commissionRate : "-"}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("commissionCreation.columns.value"),
    accessor: "commissionValue",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.commissionType === 0 ? row.commissionValue : "-"}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("commissionCreation.columns.minAmount"),
    accessor: "minCommissionAmount",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.minCommissionAmount || "-"}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("commissionCreation.columns.maxAmount"),
    accessor: "maxCommissionAmount",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.maxCommissionAmount || "-"}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("commissionCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("commissionCreation.status.active") : t("commissionCreation.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("commissionCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/commissionCreation/create?commissionId=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
