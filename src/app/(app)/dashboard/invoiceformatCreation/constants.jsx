import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("invoicing")
export const getInvoiceFormatForm = (
  isEditMode,
  t,
  form3Ref,
  invoiceTypeOptions
) => [
  {
    name: "invoiceTypeId",
    label: t("invoiceformatCreation.form.invoiceType"),
    type: "select",
    required: true,
    gridCols: 1,
    options: invoiceTypeOptions,
  },
  {
    name: "invoiceFormatName",
    label: t("invoiceformatCreation.form.invoiceFormat"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "invoiceFormatDisplayName",
    label: t("invoiceformatCreation.form.displayName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "prefix",
    label: t("invoiceformatCreation.form.prefix"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "sufix",
    label: t("invoiceformatCreation.form.sufix"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "beginFrom",
    label: t("invoiceformatCreation.form.beginFrom"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "codeLength",
    label: t("invoiceformatCreation.form.codeLength"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "prefillWithZero",
    label: t("invoiceformatCreation.form.prefillWithZero"),
    type: "radio",
    defaultValue: "1",
    options: [
      { label: t("common.yes"), value: "1" },
      { label: t("common.no"), value: "0" },
    ],
    gridCols: 1,
  },
  {
    name: "startDate",
    label: t("invoiceformatCreation.form.startDate"),
    type: "date",
    required: true,
    gridCols: 1,
    max: () => form3Ref.current?.getValues()?.endDate || undefined,
  },

  {
    name: "endDate",
    label: t("invoiceformatCreation.form.endDate"),
    type: "date",
    required: true,
    gridCols: 1,
    min: () => form3Ref.current?.getValues()?.startDate || undefined,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("invoiceformatCreation.form.active"),
          type: "radio",
          defaultValue: "1",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
        {
          name: "isDeleted",
          label: t("invoiceformatCreation.form.delete"),
          type: "radio",
          defaultValue: "0",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
  {
    name: "invoiceFormatDescription",
    label: t("invoiceformatCreation.form.description"),
    type: "textarea",
    required: true,
    gridCols: 3,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("invoiceformatCreation.form.descriptionLength"),
  },
];

export const formatDateForInput = (dateStr) => {
  if (!dateStr) return "";
  return dateStr.split("T")[0]; // "2025-04-01"
};

export const getInvoiceFormatTable = (router, t) => [
  {
    header: t("invoiceformatCreation.columns.invoiceType"),
    accessor: "invoiceTypeId",
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row.invoiceTypeName}</div>
    ),
  },
  {
    header: t("invoiceformatCreation.columns.invoiceFormatName"),
    accessor: "invoiceFormatName",
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row?.invoiceFormatName}
      </div>
    ),
  },

  {
    header: t("invoiceformatCreation.columns.prefix"),
    accessor: "prefix",
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5"><bdi>{row.prefix}</bdi></div>
    ),
  },

  {
    header: t("invoiceformatCreation.columns.beginFrom"),
    accessor: "beginFrom",
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5"><bdi>{row.beginFrom}</bdi></div>
    ),
  },
  {
    header: t("invoiceformatCreation.columns.codeLength"),
    accessor: "codeLength",
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5"><bdi>{row.codeLength}</bdi></div>
    ),
  },

  {
    header: t("invoiceformatCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("invoiceformatCreation.status.active") : t("invoiceformatCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("invoiceformatCreation.columns.startDate"),
    accessor: "startDate",
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5"><bdi>{row.startDate}</bdi></div>
    ),
  },
  {
    header: t("invoiceformatCreation.columns.endDate"),
    accessor: "endDate",
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5"><bdi>{row.endDate}</bdi></div>
    ),
  },
  {
    header: t("invoiceformatCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/invoiceformatCreation/create?invoiceformatId=${row.id}`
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
