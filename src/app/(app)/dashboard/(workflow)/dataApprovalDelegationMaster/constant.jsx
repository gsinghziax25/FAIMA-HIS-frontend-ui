import { Button } from "@/components/ui/button";
import { FiEdit, FiEye, FiTrash2, FiPower } from "react-icons/fi";
import { FaArrowRightLong } from "react-icons/fa6";

const getInitial = (name = "") => name.trim().charAt(0).toUpperCase() || "-";

const UserCell = ({ name, color }) => (
  <div className="flex items-center gap-3">
    <div
      className={`w-11 h-11 rounded-full flex items-center justify-center font-semibold ${color}`}
    >
      {getInitial(name)}
    </div>
    <span>{name}</span>
  </div>
);

// `t` = useT("access"), `fmt` = useLocaleFormat()
export const getDelegationColumns = (router, t, fmt) => [
  {
    header: t("workflow.delegation.columns.fromUser"),
    accessor: "fromUserName",
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-6">
        <UserCell name={row.fromUserName} color="bg-gray-100 text-slate-600" />
        <FaArrowRightLong className="text-gray-500 text-lg rtl:rotate-180" />
      </div>
    ),
  },

  {
    header: t("workflow.delegation.columns.toUser"),
    accessor: "toUserName",
    sortable: true,
    render: (row) => (
      <UserCell name={row.toUserName} color="bg-red-50 text-red-600" />
    ),
  },

  {
    header: t("workflow.delegation.columns.startDate"),
    accessor: "startDate",
    render: (row) => (row.startDate ? <bdi>{fmt.date(row.startDate)}</bdi> : "-"),
  },

  {
    header: t("workflow.delegation.columns.endDate"),
    accessor: "endDate",
    render: (row) => (row.endDate ? <bdi>{fmt.date(row.endDate)}</bdi> : "-"),
  },

  {
    header: t("workflow.common.status"),
    accessor: "isActive",
    allowFilter: false,
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "primaryOutline" : "secondaryOutline"}
        className={row.isActive ? "text-green-600" : "text-red-600"}
      >
        <span>●</span>{" "}
        {row.isActive
          ? t("workflow.common.active")
          : t("workflow.common.inactive")}
      </Button>
    ),
  },

  {
    header: t("common.actions"),
    accessor: "action",
    allowFilter: false,
    render: (row) => (
      <div className="flex items-center gap-3">
        <button
          onClick={() =>
            router.push(`/dashboard/dataApprovalDelegationMaster/create?id=${row.id}`)
          }
          className="hover:text-primary"
          title={t("common.edit")}
          aria-label={t("common.edit")}
        >
          <FiEdit size={20} />
        </button>
      </div>
    ),
  },
];
