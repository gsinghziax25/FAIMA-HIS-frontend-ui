import { Button } from "@/components/ui/button";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

// Same vocabulary as OPD_PatientEducation.Topic so a material's category becomes
// the encounter record's topic. Values are sent to the API in English.
export const EDUCATION_CATEGORIES = [
  "Diagnosis",
  "Medication",
  "Diet / Lifestyle",
  "Follow-up Care",
  "Procedure",
  "Other",
];

export const EDUCATION_LANGUAGES = ["en", "ar"];
export const EDUCATION_CONTENT_TYPES = ["Text", "Link"];

export const categoryLabel = (t, value) =>
  value
    ? t(`education.topics.${keySlug(value)}`, { defaultValue: value })
    : "-";

export const languageLabel = (t, value) =>
  value ? t(`eduLibrary.languages.${value}`, { defaultValue: value }) : "-";

// `t` = useT("opd")
export const getEducationMaterialForm = (isEditMode, t) => [
  {
    name: "title",
    label: t("patientEducationMaterial.form.title"),
    type: "text",
    required: true,
    maxLength: 300,
    gridCols: 1,
  },
  {
    name: "titleArabic",
    label: t("patientEducationMaterial.form.titleArabic"),
    type: "text",
    required: false,
    maxLength: 300,
    gridCols: 1,
  },
  {
    name: "category",
    label: t("patientEducationMaterial.form.category"),
    type: "select",
    required: true,
    options: EDUCATION_CATEGORIES.map((c) => ({
      label: categoryLabel(t, c),
      value: c,
    })),
    gridCols: 1,
  },
  {
    name: "language",
    label: t("patientEducationMaterial.form.language"),
    type: "select",
    required: true,
    options: EDUCATION_LANGUAGES.map((l) => ({
      label: languageLabel(t, l),
      value: l,
    })),
    gridCols: 1,
  },
  {
    name: "contentType",
    label: t("patientEducationMaterial.form.contentType"),
    type: "radio",
    defaultValue: "Text",
    options: EDUCATION_CONTENT_TYPES.map((c) => ({
      label: t(`patientEducationMaterial.contentTypes.${keySlug(c)}`),
      value: c,
    })),
    gridCols: 1,
  },
  {
    name: "summary",
    label: t("patientEducationMaterial.form.summary"),
    type: "text",
    required: false,
    maxLength: 500,
    gridCols: 1,
  },
  {
    name: "icd10Code",
    label: t("patientEducationMaterial.form.icd10Code"),
    type: "text",
    required: false,
    maxLength: 20,
    gridCols: 1,
  },
  {
    name: "drugKeyword",
    label: t("patientEducationMaterial.form.drugKeyword"),
    type: "text",
    required: false,
    maxLength: 100,
    gridCols: 1,
  },
  {
    name: "contentUrl",
    label: t("patientEducationMaterial.form.contentUrl"),
    type: "text",
    required: false,
    maxLength: 1000,
    placeholder: t("patientEducationMaterial.form.contentUrlPlaceholder"),
    gridCols: 1,
  },
  {
    name: "contentText",
    label: t("patientEducationMaterial.form.contentText"),
    type: "textarea",
    required: false,
    placeholder: t("patientEducationMaterial.form.contentTextPlaceholder"),
    gridCols: 2,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("patientEducationMaterial.form.active"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

// `onDelete(row)` is supplied by the list page (it owns the confirm + mutation).
export const getEducationMaterialTable = (router, t, onDelete) => [
  {
    header: t("patientEducationMaterial.columns.title"),
    accessor: "title",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.title}</p>,
  },
  {
    header: t("patientEducationMaterial.columns.titleArabic"),
    accessor: "titleArabic",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p dir="auto">{row.titleArabic || "-"}</p>,
  },
  {
    header: t("patientEducationMaterial.columns.category"),
    accessor: "category",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{categoryLabel(t, row.category)}</p>,
  },
  {
    header: t("patientEducationMaterial.columns.language"),
    accessor: "language",
    sortable: true,
    render: (row) => <p>{languageLabel(t, row.language)}</p>,
  },
  {
    header: t("patientEducationMaterial.columns.contentType"),
    accessor: "contentType",
    render: (row) => (
      <p>
        {t(`patientEducationMaterial.contentTypes.${keySlug(row.contentType)}`, {
          defaultValue: row.contentType,
        })}
      </p>
    ),
  },
  {
    header: t("patientEducationMaterial.columns.icd10Code"),
    accessor: "icd10Code",
    render: (row) => (
      <p>
        <bdi>{row.icd10Code || "-"}</bdi>
      </p>
    ),
  },
  {
    header: t("patientEducationMaterial.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("patientEducationMaterial.status.active")
          : t("patientEducationMaterial.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("patientEducationMaterial.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-3">
        <button
          onClick={() =>
            router.push(
              `/dashboard/patientEducationMaterial/create?materialId=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
          aria-label={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
        <button
          onClick={() => onDelete?.(row)}
          className="cursor-pointer text-red-600 transition hover:scale-110"
          title={t("common.delete")}
          aria-label={t("common.delete")}
        >
          <FiTrash2 className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
