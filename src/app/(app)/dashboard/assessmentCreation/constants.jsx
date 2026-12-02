import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("clinical")
export const getAssessmentForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("assessmentCreation.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("assessmentCreation.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "category",
    label: t("assessmentCreation.form.category"),
    type: "text", // ya select agar fixed categories ho
    required: true,
    gridCols: 1,
  },
  {
    name: "displayOrder",
    label: t("assessmentCreation.form.displayOrder"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "description",
    label: t("assessmentCreation.form.description"),
    type: "textarea",
    required: false,
    gridCols: 2,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("assessmentCreation.form.descriptionValidation"),
  },
  {
    name: "normalFindings",
    label: t("assessmentCreation.form.normalFindings"),
    type: "textarea",
    required: false,
    gridCols: 2,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("assessmentCreation.form.active"),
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

export const getAssessmentTablecolumns = (router, t) => [
  {
    header: t("assessmentCreation.columns.code"),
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
    header: t("assessmentCreation.columns.name"),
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
    header: t("assessmentCreation.columns.category"),
    accessor: "category",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.category || "-"}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("assessmentCreation.columns.displayOrder"),
    accessor: "displayOrder",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.displayOrder || "-"}</bdi>
          </p>
        </div>
      </div>
    ),
  },

  {
    header: t("assessmentCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("assessmentCreation.status.active")
          : t("assessmentCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("assessmentCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/assessmentCreation/create?assessmentCreationId=${row.id}`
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
