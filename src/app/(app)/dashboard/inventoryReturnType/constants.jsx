import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getReturnTypeForm = (router, t, dispatch, toggleUserStatus) => [
  {
    header: t("inventoryReturnType.columns.returnTypeCode"),
    accessor: "returnTypeCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.returnTypeCode}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryReturnType.columns.returnTypeName"),
    accessor: "returnTypeName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.returnTypeName}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryReturnType.columns.description"),
    accessor: "description",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.description || "-"}
      </div>
    ),
  },
  {
    header: t("inventoryReturnType.columns.patientReturnAllowed"),
    accessor: "isPatientReturnAllowed",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isPatientReturnAllowed ? "primary" : "dangerOutline"}
        onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isPatientReturnAllowed
          ? t("inventoryReturnType.status.allowed")
          : t("inventoryReturnType.status.notAllowed")}
      </Button>
    ),
  },

  {
    header: t("inventoryReturnType.columns.vendorReturnAllowed"),
    accessor: "isVendorReturnAllowed",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isVendorReturnAllowed ? "primary" : "dangerOutline"}
        onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isVendorReturnAllowed
          ? t("inventoryReturnType.status.allowed")
          : t("inventoryReturnType.status.notAllowed")}
      </Button>
    ),
  },

  {
    header: t("inventoryReturnType.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "primary" : "dangerOutline"}
        // onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isActive
          ? t("inventoryReturnType.status.active")
          : t("inventoryReturnType.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventoryReturnType.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryReturnType/create?inventoryReturnTypeId=${row.id}`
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
