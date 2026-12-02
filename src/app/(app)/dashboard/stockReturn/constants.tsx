// `t` = useT("stock")
export const getStockReturnCreationForm = (t: any) => [
  {
    name: "entityName",
    label: t("stockReturn.form.returnNumber"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "tenantId",
    label: t("stockReturn.form.returnDate"),
    type: "date",
    gridCols: 1,
    placeholder: t("stockReturn.form.selectTenant"),
    required: true,
    // options: tenantOptions,
  },
  {
    name: "entityType",
    label: t("stockReturn.form.fromStore"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("stockReturn.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("stockReturn.form.requestedBy"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("stockReturn.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("stockReturn.form.priority"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("stockReturn.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("stockReturn.form.transferReason"),
    type: "text",
    required: true,
    gridCols: 3,
    placeholder: t("stockReturn.form.enterEntityType"),
  },
  //   ...(isEditMode
  // ? [
  {
    name: "isActive",
    label: t("stockReturn.form.active"),
    type: "radio",
    options: [
      { label: t("stockReturn.form.active"), value: true },
      { label: t("stockReturn.form.inactive"), value: false },
    ],
    gridCols: 1,
  },

  // {
  //   name: "isDelete",
  //   label: "Delete",
  //   type: "radio",
  //   options: [
  //     { label: "Yes", value: true },
  //     { label: "No", value: false },
  //   ],
  //   gridCols: 1,
  // },
  //   ]
  // : []),
];
