import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("lab")
export const getLabAnalyzerForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("analyzer.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("analyzer.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "department",
    label: t("analyzer.form.department"),
    type: "text",
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("analyzer.form.active"),
          type: "radio",
          options: [
            { label: t("analyzer.status.active"), value: "1" },
            { label: t("analyzer.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getLabAnalyzerTable = (router, t) => [
  {
    header: t("analyzer.columns.code"),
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
    header: t("analyzer.columns.name"),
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
    header: t("analyzer.columns.department"),
    accessor: "department",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.department}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("analyzer.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("analyzer.status.active")
          : t("analyzer.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("analyzer.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/labAnalyzer/create?labAnalyzerId=${row.id}`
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
