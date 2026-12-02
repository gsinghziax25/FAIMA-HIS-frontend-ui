// `t` = useT("stock")
export const getStockTransferCreationForm = (t) => [
  {
    name: "entityName",
    label: t("stockTransfer.form.transferNumber"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "tenantId",
    label: t("stockTransfer.form.transferDate"),
    type: "date",
    gridCols: 1,
    placeholder: t("stockTransfer.form.selectTenant"),
    required: true,
    // options: tenantOptions,
  },
  {
    name: "entityType",
    label: t("stockTransfer.form.fromStore"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("stockTransfer.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("stockTransfer.form.requestedBy"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("stockTransfer.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("stockTransfer.form.priority"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("stockTransfer.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("stockTransfer.form.transferReason"),
    type: "text",
    required: true,
    gridCols: 3,
    placeholder: t("stockTransfer.form.enterEntityType"),
  },
  //   ...(isEditMode
  // ? [
  {
    name: "isActive",
    label: t("stockTransfer.form.active"),
    type: "radio",
    options: [
      { label: t("stockTransfer.form.active"), value: true },
      { label: t("stockTransfer.form.inactive"), value: false },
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
