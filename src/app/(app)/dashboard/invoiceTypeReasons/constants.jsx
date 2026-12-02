// `t` = useT("invoicing")
export const getInvoiceReasonTypeForm = (t) => [
  {
    name: "invoiceReturnReasonName",
    label: t("invoiceTypeReasons.form.reason"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "invoiceReturnReasonDisplayName",
    label: t("invoiceTypeReasons.form.displayName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "isActive",
    label: t("invoiceTypeReasons.form.active"),
    type: "radio",
    options: [
      { label: t("invoiceTypeReasons.status.active"), value: "1" },
      { label: t("invoiceTypeReasons.status.inactive"), value: "2" },
    ],
    gridCols: 1,
  },
  {
    name: "invoiceReturnReasonDescription",
    label: t("invoiceTypeReasons.form.description"),
    type: "textarea",
    required: true,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("invoiceTypeReasons.form.descriptionLength"),
    gridCols: 4,
  },
];
