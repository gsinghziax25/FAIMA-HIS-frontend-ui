import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("clinical")
export const getAllergenTypeForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("allergenType.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("allergenType.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("allergenType.form.active"),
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

export const getAllergerTypeColumns = (router, t) => [
  {
    header: t("allergenType.columns.code"),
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
    header: t("allergenType.columns.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.name}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("allergenType.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("allergenType.status.active")
          : t("allergenType.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("allergenType.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/allergenType/create?allergenTypeId=${row.id}`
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
