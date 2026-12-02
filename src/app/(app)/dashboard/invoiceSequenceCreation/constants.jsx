import { FiEdit } from "react-icons/fi";

// `t` = useT("invoicing")
export const getInvoiceSequenceForm = (
  isEditMode,
  t,
  invoiceFormatOptions,
  invoiceTypeOptions,
  entityOptions,
  tenantOptions
) => [
  {
    name: "invoiceTypeId",
    label: t("invoiceSequenceCreation.form.invoiceType"),
    type: "select",
    required: true,
    gridCols: 1,
    options: invoiceTypeOptions,
  },
  {
    name: "invoiceFormatId",
    label: t("invoiceSequenceCreation.form.invoiceFormat"),
    type: "select",
    required: true,
    gridCols: 1,
    options: invoiceFormatOptions,
  },
  {
    name: "invoiceNo",
    label: t("invoiceSequenceCreation.form.invoiceNo"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "invoiceSeqNo",
    label: t("invoiceSequenceCreation.form.invoiceSeqNo"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "prefix",
    label: t("invoiceSequenceCreation.form.prefix"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "sufix",
    label: t("invoiceSequenceCreation.form.sufix"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("invoiceSequenceCreation.form.active"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
        {
          name: "isDelete",
          label: t("invoiceSequenceCreation.form.delete"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getInvoiceSequenceTable = (router, t) => [
  {
    header: t("invoiceSequenceCreation.columns.invoiceSeqNo"),
    accessor: "invoiceSeqNo",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5"><bdi>{row?.invoiceSeqNo}</bdi></div>
    ),
  },
  {
    header: t("invoiceSequenceCreation.columns.invoiceNo"),
    accessor: "invoiceNo",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5"><bdi>{row?.invoiceNo}</bdi></div>
    ),
  },
  {
    header: t("invoiceSequenceCreation.columns.invoiceType"),
    accessor: "invoiceTypeName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">{row.invoiceTypeName}</div>
    ),
  },
  {
    header: t("invoiceSequenceCreation.columns.invoiceFormat"),
    accessor: "invoiceFormatName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="max-w-87.5 text-sm leading-5">
        {row.invoiceFormatName}
      </div>
    ),
  },
  {
    header: t("invoiceSequenceCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/invoiceSequenceCreation/create?invoiceSeqId=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110 py-1"
          title={t("common.edit")}
          aria-label={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
