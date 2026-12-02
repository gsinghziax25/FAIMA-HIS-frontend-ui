import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

// `t` = useT("clinical")
export const getMedicineForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("medicineCreation.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("medicineCreation.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "strength",
    label: t("medicineCreation.form.strength"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "genericName",
    label: t("medicineCreation.form.genericName"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "therapeuticClass",
    label: t("medicineCreation.form.therapeuticClass"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "formularyStatus",
    label: isEditMode
      ? t("medicineCreation.form.formularyStatusEdit")
      : t("medicineCreation.form.formularyStatus"),
    type: "select",
    required: true,
    disabled: isEditMode,
    options: [
      { label: t("medicineCreation.formularyStatus.formulary"), value: "Formulary" },
      { label: t("medicineCreation.formularyStatus.restricted"), value: "Restricted" },
      { label: t("medicineCreation.formularyStatus.nonformulary"), value: "NonFormulary" },
    ],
    gridCols: 1,
  },
  {
    name: "restrictedToSpecialty",
    label: t("medicineCreation.form.restrictedTo"),
    type: "text",
    disabled: isEditMode,
    gridCols: 1,
  },
  {
    name: "recommendedDose",
    label: t("medicineCreation.form.recommendedDose"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "maximumDose",
    label: t("medicineCreation.form.maximumDose"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "contraindications",
    label: t("medicineCreation.form.contraindications"),
    type: "textarea",
    gridCols: 2,
  },
  {
    name: "safetyWarnings",
    label: t("medicineCreation.form.safetyWarnings"),
    type: "textarea",
    gridCols: 2,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("medicineCreation.form.active"),
          type: "radio",
          options: [
            { label: t("medicineCreation.status.active"), value: "1" },
            { label: t("medicineCreation.status.inactive"), value: "0" },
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

export const getMedicineTable = (router, t) => [
  {
    header: t("medicineCreation.columns.code"),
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
    header: t("medicineCreation.columns.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row.name}</div>
    ),
  },
  {
    header: t("medicineCreation.columns.strength"),
    accessor: "strength",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        <bdi>{row?.strength}</bdi>
      </div>
    ),
  },

  {
    header: t("medicineCreation.columns.formulary"),
    accessor: "formularyStatus",
    sortable: true,
    columnSearchable: true,
    render: (row) => {
      const status = row?.formularyStatus || "Formulary";
      const styles =
        status === "NonFormulary"
          ? "bg-red-50 text-red-700 border-red-200"
          : status === "Restricted"
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : "bg-green-50 text-green-700 border-green-200";
      return (
        <span
          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles}`}
        >
          {t(`medicineCreation.formularyStatus.${keySlug(status)}`, { defaultValue: status === "NonFormulary" ? "Non-Formulary" : status })}
        </span>
      );
    },
  },
  {
    header: t("medicineCreation.columns.therapeuticClass"),
    accessor: "therapeuticClass",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.therapeuticClass || "-"}
      </div>
    ),
  },
  {
    header: t("medicineCreation.columns.active"),
    accessor: "isActive",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("medicineCreation.status.active") : t("medicineCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("medicineCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/medicineCreation/create?medicineId=${row.id}`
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
