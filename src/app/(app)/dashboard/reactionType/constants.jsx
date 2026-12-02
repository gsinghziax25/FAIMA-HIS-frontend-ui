import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("clinical")
export const getReactionTypeForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("reactionType.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("reactionType.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "category",
    label: t("reactionType.form.category"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "isEmergency",
    label: t("reactionType.form.isEmergency"),
    type: "radio",
    defaultValue: "false",
    options: [
      { label: t("common.yes"), value: "true" },
      { label: t("common.no"), value: "false" },
    ],
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("reactionType.form.active"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "0" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
];

export const getReactionType = (router, t) => [
  {
    header: t("reactionType.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.code}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("reactionType.columns.name"),
    accessor: "name",
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.name}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("reactionType.columns.category"),
    accessor: "category",
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.category}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("reactionType.columns.isEmergency"),
    accessor: "isEmergency",
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.isEmergency ? t("common.yes") : t("common.no")}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("reactionType.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("reactionType.status.active") : t("reactionType.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("reactionType.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/reactionType/create?reactionTypeId=${row.id}`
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
