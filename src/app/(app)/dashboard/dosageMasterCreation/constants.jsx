import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("clinical")
export const getDosageForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("dosageMasterCreation.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("dosageMasterCreation.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "routeCode",
    label: t("dosageMasterCreation.form.routeCode"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("dosageMasterCreation.form.active"),
          type: "radio",
          defaultValue: "1",
          options: [
            { label: t("dosageMasterCreation.status.active"), value: "1" },
            { label: t("dosageMasterCreation.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },

        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   defaultValue: "0",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "0" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
];

export const getDosageMasterTable = (router, t) => [
  {
    header: t("dosageMasterCreation.columns.code"),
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
    header: t("dosageMasterCreation.columns.name"),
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
    header: t("dosageMasterCreation.columns.routeCode"),
    accessor: "routeCode",
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.routeCode}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("dosageMasterCreation.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("dosageMasterCreation.status.active")
          : t("dosageMasterCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("dosageMasterCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/dosageMasterCreation/create?dosageMasterCreationId=${row.id}`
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
