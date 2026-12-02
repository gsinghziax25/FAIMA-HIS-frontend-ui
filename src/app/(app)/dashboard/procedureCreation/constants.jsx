import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// Procedure classification: Minor = performed in the Doctor Station; Major = only
// requested there and performed at the OT / Endoscopy station.
export const PROCEDURE_CLASSES = ["Minor", "Major"];
export const PROCEDURE_STATIONS = ["OT", "Endoscopy"];

// `t` = useT("clinical"), `tOpd` = useT("opd") (classification labels live in the opd module)
export const getProcedureForm = (
  isEditMode,
  t,
  tOpd,
  procedureClass = "Minor",
  onClassChange
) => [
  {
    name: "code",
    label: t("procedureCreation.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("procedureCreation.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "category",
    label: t("procedureCreation.form.category"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "duration",
    label: t("procedureCreation.form.duration"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "procedureClass",
    label: tOpd("procWorkflow.master.class"),
    type: "select",
    options: PROCEDURE_CLASSES.map((value) => ({
      value,
      label: tOpd(`procWorkflow.master.classOptions.${value.toLowerCase()}`),
    })),
    required: true,
    gridCols: 1,
    onChange: onClassChange,
  },
  // Chargemaster fields — optional here; billing can also maintain them in bulk in
  // Diagnostic Pricing. A procedure completed with no price is flagged as a
  // missing charge instead of being billed at zero.
  {
    name: "price",
    label: tOpd("procBilling.master.price"),
    type: "float",
    min: 0,
    max: 9999999.99,
    required: false,
    gridCols: 1,
  },
  {
    name: "cptCode",
    label: tOpd("procBilling.master.cpt"),
    type: "text",
    maxLength: 5,
    placeholder: tOpd("procBilling.master.cptPlaceholder"),
    required: false,
    gridCols: 1,
  },
  // Station is only meaningful (and required) for Major procedures.
  ...(procedureClass === "Major"
    ? [
        {
          name: "stationType",
          label: tOpd("procWorkflow.master.station"),
          type: "select",
          options: PROCEDURE_STATIONS.map((value) => ({
            value,
            label: tOpd(`procWorkflow.station.${value.toLowerCase()}`),
          })),
          required: true,
          gridCols: 1,
        },
      ]
    : []),
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("procedureCreation.form.active"),
          type: "radio",
          options: [
            { label: t("procedureCreation.status.active"), value: "1" },
            { label: t("procedureCreation.status.inactive"), value: "0" },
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

export const getProcedureTable = (router, t, tOpd) => [
  {
    header: t("procedureCreation.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        <bdi>{row?.code}</bdi>
      </div>
    ),
  },
  {
    header: t("procedureCreation.columns.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row.name}</div>
    ),
  },
  {
    header: t("procedureCreation.columns.category"),
    accessor: "category",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.category}</div>
    ),
  },
  {
    header: tOpd("procWorkflow.master.columns.class"),
    accessor: "procedureClass",
    sortable: true,
    render: (row) =>
      row?.procedureClass === "Major"
        ? tOpd("procWorkflow.master.classWithStation", {
            station: tOpd(
              `procWorkflow.station.${String(row?.stationType || "").toLowerCase()}`,
              { defaultValue: row?.stationType || "" }
            ),
          })
        : tOpd("procWorkflow.master.classOptions.minor"),
  },
  {
    header: tOpd("procBilling.master.cpt"),
    accessor: "cptCode",
    sortable: true,
    render: (row) =>
      row?.cptCode ? (
        <bdi className="font-mono text-xs">{row.cptCode}</bdi>
      ) : (
        <span className="text-gray-400">—</span>
      ),
  },
  {
    header: tOpd("procBilling.master.price"),
    accessor: "price",
    sortable: true,
    render: (row) =>
      row?.price != null ? (
        <bdi>
          {Number(row.price).toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </bdi>
      ) : (
        <span className="text-xs font-medium text-amber-600">
          {tOpd("procBilling.master.notPriced")}
        </span>
      ),
  },
  {
    header: t("procedureCreation.columns.duration"),
    accessor: "duration",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        <bdi>{row?.duration}</bdi>
      </div>
    ),
  },
  {
    header: t("procedureCreation.columns.active"),
    accessor: "isActive",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("procedureCreation.status.active") : t("procedureCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("procedureCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/procedureCreation/create?procedureId=${row.id}`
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
