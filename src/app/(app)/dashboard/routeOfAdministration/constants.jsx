import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("clinical")
export const getRouteOfAdministrationForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("routeOfAdministration.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("routeOfAdministration.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "abbreviation",
    label: t("routeOfAdministration.form.abbreviation"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("routeOfAdministration.form.active"),
          type: "radio",
          defaultValue: "1",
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
export const getRouteOfAdministrationTable = (router, t) => [
  {
    header: t("routeOfAdministration.columns.code"),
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
    header: t("routeOfAdministration.columns.name"),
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
    header: t("routeOfAdministration.columns.abbreviation"),
    accessor: "abbreviation",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.abbreviation}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("routeOfAdministration.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("routeOfAdministration.status.active") : t("routeOfAdministration.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("routeOfAdministration.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/routeOfAdministration/create?routeOfAdministrationId=${row.id}`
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
