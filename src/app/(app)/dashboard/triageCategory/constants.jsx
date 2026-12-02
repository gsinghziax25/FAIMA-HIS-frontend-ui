// `t` = useT("opd")
// Severity value (sent to / read from the API) -> translated display label.
export const getTriageSeverityMap = (t) => ({
  1: t("triageCategory.severity.critical"),
  2: t("triageCategory.severity.high"),
  3: t("triageCategory.severity.moderate"),
  4: t("triageCategory.severity.low"),
  5: t("triageCategory.severity.normal"),
});

export const getTriageCategoryForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("triageCategory.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("triageCategory.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "level",
    label: t("triageCategory.form.level"),
    type: "select",
    required: true,
    options: [
      { label: t("triageCategory.severity.critical"), value: 1 },
      { label: t("triageCategory.severity.high"), value: 2 },
      { label: t("triageCategory.severity.moderate"), value: 3 },
      { label: t("triageCategory.severity.low"), value: 4 },
      { label: t("triageCategory.severity.normal"), value: 5 },
    ],
    gridCols: 1,
  },
  {
    name: "colorCode",
    label: t("triageCategory.form.colorCode"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "maxWaitTimeMinutes",
    label: t("triageCategory.form.maxWaitTime"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "priority",
    label: t("triageCategory.form.priority"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "requiresImmediateAttention",
    label: t("triageCategory.form.requiresImmediateAttention"),
    type: "radio",
    defaultValue: "false",
    options: [
      { label: t("common.yes"), value: "true" },
      { label: t("common.no"), value: "false" },
    ],
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("triageCategory.form.active"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDeleted",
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
