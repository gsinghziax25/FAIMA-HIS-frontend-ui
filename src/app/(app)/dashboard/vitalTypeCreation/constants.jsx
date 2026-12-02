export const getVitalTypeForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("vitalTypeCreation.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("vitalTypeCreation.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "unit",
    label: t("vitalTypeCreation.form.unit"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "referenceRangeMin",
    label: t("vitalTypeCreation.form.referenceRangeMin"),
    type: "float",
    gridCols: 1,
  },
  {
    name: "referenceRangeMax",
    label: t("vitalTypeCreation.form.referenceRangeMax"),
    type: "float",
    gridCols: 1,
  },
  {
    name: "isRequired",
    label: t("vitalTypeCreation.form.isRequired"),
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
          label: t("vitalTypeCreation.form.active"),
          type: "radio",
          options: [
            { label: t("vitalTypeCreation.status.active"), value: "1" },
            { label: t("vitalTypeCreation.status.inactive"), value: "0" },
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
