import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

// Units a quick-pick duration can be expressed in (English values are stored / sent to the API)
export const DURATION_UNIT_VALUES = ["Days", "Weeks", "Months"];

// `t` = useT("clinical"), `tx` = useT("opd") (rxDuration section: unit labels)
export const getDurationForm = (isEditMode, t, tx) => [
  {
    name: "code",
    label: t("durationMaster.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("durationMaster.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "days",
    label: tx("rxDuration.master.value"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "unit",
    label: tx("rxDuration.master.unit"),
    type: "select",
    options: DURATION_UNIT_VALUES.map((unit) => ({
      label: tx(`rxDuration.units.${keySlug(unit)}`),
      value: unit,
    })),
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("durationMaster.form.active"),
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

export const getDurationMasterTable = (router, t, tx) => [
  {
    header: t("durationMaster.columns.code"),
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
    header: t("durationMaster.columns.name"),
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
    header: tx("rxDuration.master.value"),
    accessor: "days",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.days}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: tx("rxDuration.master.unit"),
    accessor: "unit",
    sortable: true,
    render: (row) => (
      <p>
        {tx(`rxDuration.units.${keySlug(row.unit || "Days")}`, {
          defaultValue: row.unit || "Days",
        })}
      </p>
    ),
  },

  {
    header: t("durationMaster.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("durationMaster.status.active") : t("durationMaster.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("durationMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/durationMaster/create?durationMasterId=${row.id}`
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
