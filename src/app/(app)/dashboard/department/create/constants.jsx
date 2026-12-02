const getDepartmentForm = (
  headDoctorOptions,
  formRef,
  departmentById,
  isEditMode,
  t
) => [
  {
    name: "code",
    label: t("department.form.code"),
    type: "text",
    required: false,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("department.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "headDoctorId",
    label: t("department.form.headDoctor"),
    type: "select",
    options: headDoctorOptions,
    required: true,
    gridCols: 1,
  },
  {
    name: "location",
    label: t("department.form.location"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "contactNumber",
    label: t("department.form.contactNumber"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "email",
    label: t("department.form.email"),
    type: "email",
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("department.form.status"),
          type: "radio",
          defaultValue:
            departmentById?.data?.isActive === false ? "0" : "1",
          options: [
            {
              label: t("department.status.active"),
              value: "1",
            },
            {
              label: t("department.status.inactive"),
              value: "0",
            },
          ],
          gridCols: 1,
        },
      ]
    : []),

  {
    name: "description",
    label: t("department.form.description"),
    type: "textarea",
    required: true,
    maxLength: 500,
    gridCols: 3,
  },
];