import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("lab")
export const getLabTestMasterForm = (
  isEditMode,
  categoryOptions = [],
  specimenTypeOptions = [],
  t
) => [
  {
    name: "code",
    label: t("testMaster.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("testMaster.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "categoryId",
    label: t("testMaster.form.category"),
    type: "select",
    options: categoryOptions,
    gridCols: 1,
  },
  {
    name: "specimenTypeId",
    label: t("testMaster.form.specimenType"),
    type: "select",
    options: specimenTypeOptions,
    gridCols: 1,
  },
  {
    name: "department",
    label: t("testMaster.form.department"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "unit",
    label: t("testMaster.form.unit"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "price",
    label: t("testMaster.form.price"),
    type: "float",
    gridCols: 1,
  },
  {
    name: "cptCode",
    label: t("testMaster.form.cptCode"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "tatHours",
    label: t("testMaster.form.tatHours"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "normalRangeLow",
    label: t("testMaster.form.normalRangeLow"),
    type: "float",
    gridCols: 1,
  },
  {
    name: "normalRangeHigh",
    label: t("testMaster.form.normalRangeHigh"),
    type: "float",
    gridCols: 1,
  },
  {
    name: "criticalLow",
    label: t("testMaster.form.criticalLow"),
    type: "float",
    gridCols: 1,
  },
  {
    name: "criticalHigh",
    label: t("testMaster.form.criticalHigh"),
    type: "float",
    gridCols: 1,
  },
  {
    name: "referenceRangeText",
    label: t("testMaster.form.referenceRangeText"),
    type: "textarea",
    gridCols: 2,
  },
  {
    name: "deltaCheckPercent",
    label: t("testMaster.form.deltaCheckPercent"),
    type: "float",
    gridCols: 1,
  },
  {
    name: "isPanel",
    label: t("testMaster.form.isPanel"),
    type: "radio",
    options: [
      { label: t("common.yes"), value: "1" },
      { label: t("common.no"), value: "0" },
    ],
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("testMaster.form.active"),
          type: "radio",
          options: [
            { label: t("testMaster.status.active"), value: "1" },
            { label: t("testMaster.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getLabTestMasterTable = (router, t) => [
  {
    header: t("testMaster.columns.code"),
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
    header: t("testMaster.columns.name"),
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
    header: t("testMaster.columns.category"),
    accessor: "categoryName",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.categoryName}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("testMaster.columns.specimen"),
    accessor: "specimenTypeName",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.specimenTypeName}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("testMaster.columns.price"),
    accessor: "price",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.price ?? "-"}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("testMaster.columns.tatHours"),
    accessor: "tatHours",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.tatHours ?? "-"}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("testMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("testMaster.status.active")
          : t("testMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("testMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/labTestMaster/create?labTestMasterId=${row.id}`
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
