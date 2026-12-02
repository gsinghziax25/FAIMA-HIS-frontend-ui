// `t` = useT("opd")
export const getVisitStatusForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("visitStatus.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("visitStatus.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("visitStatus.form.active"),
          type: "radio",
          options: [
            { label: t("visitStatus.status.active"), value: "1" },
            { label: t("visitStatus.status.inactive"), value: "0" },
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
