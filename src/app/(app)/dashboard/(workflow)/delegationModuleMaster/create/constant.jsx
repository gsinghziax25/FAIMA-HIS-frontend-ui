// `t` = useT("access")
export const getDelegationModuleForm = (isEditMode, t) => [
  {
    name: "delegationName",
    label: t("workflow.module.form.delegationName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "tableName",
    label: t("workflow.common.tableName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "delegationCode",
    label: t("workflow.module.form.delegationCode"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("workflow.module.form.active"),
          type: "radio",
          options: [
            { label: t("workflow.common.active"), value: "1" },
            { label: t("workflow.common.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];
