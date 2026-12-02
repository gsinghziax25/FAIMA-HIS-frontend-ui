import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("invoicing")
export const getInvoiceTypeForm = (
  isEditMode,
  t,
  tenantOptions,
  entityOptions
) => [
  {
    name: "invoiceTypeName",
    label: t("invoiceTypeCreation.form.invoiceType"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "invoiceTypeDisplayName",
    label: t("invoiceTypeCreation.form.displayName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("invoiceTypeCreation.form.active"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
        {
          name: "isDelete",
          label: t("invoiceTypeCreation.form.delete"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
  {
    name: "invoiceTypeDescription",
    label: t("invoiceTypeCreation.form.description"),
    type: "textarea",
    required: true,
    gridCols: 3,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("invoiceTypeCreation.form.descriptionLength"),
  },
];

export const getInvoiceTypeTable = (router, t) => [
  {
    header: t("invoiceTypeCreation.columns.invoiceType"),
    accessor: "invoiceTypeName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row?.invoiceTypeName}</div>
    ),
  },
  {
    header: t("invoiceTypeCreation.columns.name"),
    accessor: "invoiceTypeDisplayName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.invoiceTypeDisplayName}
      </div>
    ),
  },
  {
    header: t("invoiceTypeCreation.columns.description"),
    accessor: "invoiceTypeDescription",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.invoiceTypeDescription}
      </div>
    ),
  },

  {
    header: t("invoiceTypeCreation.columns.active"),
    accessor: "isActive",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("invoiceTypeCreation.status.active") : t("invoiceTypeCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("invoiceTypeCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/invoiceTypeCreation/create?invoiceTypeId=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
          aria-label={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
