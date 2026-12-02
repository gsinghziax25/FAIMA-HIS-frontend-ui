
export const getApprovalLevelForm = (
  formRef,
  isEditMode,
  userList,
  roleList,
  matrixById,
  loadTableOptions,
  t
) => [
  {
    name: "tableName",
    label: t("workflow.common.tableName"),
    type: "asyncSelect",
    required: true,
    gridCols: 1,
    loadOptions: loadTableOptions,
    getOptionValue: (module) => module.tableName,
    getOptionLabel: (module) => module.delegationName || module.tableName,
    defaultOptions:
      isEditMode && matrixById?.data?.tableName
        ? [{
            tableName: matrixById.data.tableName,
            delegationName: matrixById.data.delegationName || matrixById.data.tableName,
          }]
        : [],
  },
  {
    name: "levelNo",
    label: t("workflow.matrix.form.levelNo"),
    type: "number",
    required: true,
    gridCols: 1,
    min: 0,
  },
  {
    name: "userId",
    label: t("workflow.common.user"),
    type: "asyncSelect",
    loadOptions: userList,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.userName,
    defaultOptions:
      isEditMode && matrixById
        ? [{ id: matrixById?.data?.userId, userName: matrixById?.data?.userName }]
        : [],
    required: true,
    gridCols: 1,
  },
  {
    name: "roleId",
    label: t("workflow.common.role"),
    type: "asyncSelect",
    loadOptions: roleList,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.normalizedName,
    defaultOptions:
      isEditMode && matrixById
        ? [{ id: matrixById?.data?.roleId, normalizedName: matrixById?.data?.roleName }]
        : [],
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("workflow.matrix.form.active"),
          type: "radio",
          // defaultValue: data?.isActive ? "1" : "0",
          options: [
            {
              label: t("workflow.common.active"),
              value: "1",
            },
            {
              label: t("workflow.common.inactive"),
              value: "0",
            },
          ],
          gridCols: 1,
        },
      ]
    : []),
];
