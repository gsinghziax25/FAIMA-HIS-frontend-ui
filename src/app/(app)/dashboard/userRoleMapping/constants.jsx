// `t` = useT("access")
export const getRoleMappingForm = (isEditMode, roleOptions, userOptions, t) => [
  {
    name: "username",
    label: t("userRoleMapping.form.user"),
    type: "multiDays",
    placeholder: t("userRoleMapping.form.userPlaceholder"),
    required: true,
    gridCols: 1,
    options: userOptions,
  },
  {
    name: "role",
    label: t("userRoleMapping.form.role"),
    type: "select",
    placeholder: t("userRoleMapping.form.rolePlaceholder"),
    required: true,
    gridCols: 1,
    options: roleOptions,
  },
  ...(isEditMode
    ? [
        {
          name: "active",
          label: t("userRoleMapping.form.active"),
          type: "radio",
          options: [
            { label: t("userRoleMapping.status.active"), value: "1" },
            { label: t("userRoleMapping.status.inactive"), value: "2" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "delete",
        //   label: "Delete",
        //   type: "radio",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "2" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),
];
