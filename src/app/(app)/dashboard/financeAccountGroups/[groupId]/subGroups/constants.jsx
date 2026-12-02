import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("finance")
export const getAccountSubGroupForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("financeAccountGroups.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
    disabled: isEditMode,
  },
  {
    name: "name",
    label: t("financeAccountGroups.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeAccountGroups.form.active"),
          type: "radio",
          options: [
            { label: t("financeAccountGroups.status.active"), value: "1" },
            { label: t("financeAccountGroups.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getAccountSubGroupsTable = (router, groupId, t) => [
  {
    header: t("financeAccountGroups.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => <div className="text-sm leading-5"><bdi>{row?.code}</bdi></div>,
  },
  {
    header: t("financeAccountGroups.columns.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.name}</div>
    ),
  },
  {
    header: t("financeAccountGroups.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeAccountGroups.status.active") : t("financeAccountGroups.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeAccountGroups.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          title={t("common.edit")}
          aria-label={t("common.edit")}
          onClick={() =>
            router.push(
              `/dashboard/financeAccountGroups/${groupId}/subGroups/create?subGroupId=${row.id}`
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
