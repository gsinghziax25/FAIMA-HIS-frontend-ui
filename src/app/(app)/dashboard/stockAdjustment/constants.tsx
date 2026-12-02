export const getStockAdjustmentCreationForm = (t: any) => [
  {
    name: "entityName",
    label: t("stockAdjustment.form.adjustmentNumber"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "tenantId",
    label: t("stockAdjustment.form.date"),
    type: "date",
    gridCols: 1,
    placeholder: t("stockAdjustment.form.selectTenant"),
    required: true,
    // options: tenantOptions,
  },
  {
    name: "entityType",
    label: t("stockAdjustment.form.store"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("stockAdjustment.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("stockAdjustment.form.adjustmentType"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("stockAdjustment.form.enterEntityType"),
  },
  {
    name: "entityType",
    label: t("stockAdjustment.form.referenceDocument"),
    type: "file",
    required: true,
    gridCols: 3,
    placeholder: t("stockAdjustment.form.referenceDocumentPlaceholder"),
  },

  //   ...(isEditMode
  // ? [
  {
    name: "isActive",
    label: t("stockAdjustment.form.active"),
    type: "radio",
    options: [
      { label: t("stockAdjustment.form.active"), value: true },
      { label: t("stockAdjustment.form.inactive"), value: false },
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
