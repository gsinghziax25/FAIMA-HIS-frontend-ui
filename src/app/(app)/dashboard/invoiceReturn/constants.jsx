import { FiEdit } from "react-icons/fi";
import { GoDownload } from "react-icons/go";
import { dateLocale } from "@/lib/i18n/format";

// English keeps the existing en-IN style; Arabic uses Gregorian dates with Western digits.
const formatLocalDateTime = (value, lang = "en") => {
  if (!value) return "-";

  const normalizedValue =
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(value)
      ? `${value}Z`
      : value;

  const date = new Date(normalizedValue);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString(lang === "ar" ? dateLocale("ar") : "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const getInvoiceReturnColumns = ({ router, t, lang = "en" }) => [
  {
    header: t("invoiceReturn.list.columns.payerName"),
    accessor: "payerName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("invoiceReturn.list.columns.returnNo"),
    accessor: "invoiceReturnNo",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("invoiceReturn.list.columns.returnDate"),
    accessor: "invoiceReturnDate",
    sortable: true,
    columnSearchable: true,

    render: (row) => {
      return row.createdOn ?? formatLocalDateTime(row.raw?.createdOn, lang);
    },
  },
  {
    header: t("invoiceReturn.list.columns.remarks"),
    accessor: "remarks",
    sortable: true,
    columnSearchable: true,
    render: (row) => {
      const remarks = row.remarks || "-";
      return remarks.length > 50 ? `${remarks.substring(0, 50)}...` : remarks;
    },
  },
  {
    header: t("invoiceReturn.list.columns.status"),
    accessor: "status",
    sortable: true,
    columnSearchable: true,
    render: ({ status }) => (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          status === 0
            ? "bg-yellow-100 text-yellow-700"
            : "bg-green-100 text-green-700"
        }`}
      >
        {status === 1
          ? t("invoiceReturn.status.completed")
          : t("invoiceReturn.status.inDraft")}
      </span>
    ),
  },
  {
    header: t("invoiceReturn.list.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2 py-1.5">
        <button
          onClick={() =>
            router.push(
              `/dashboard/invoiceReturn/create?invoiceReturnId=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
        <button
          onClick={() => router.push(`/dashboard/invoiceReturn/${row.id}`)}
          className="group cursor-pointer transition hover:scale-110"
          title={t("invoiceReturn.list.downloadView")}
        >
          <GoDownload className="w-5 h-5 text-gray-700 transition-colors group-hover:text-red-600" />
        </button>
      </div>
    ),
  },
];
export const statusOptions = [
  { label: "All", value: "" },
  { label: "Pending", value: "0" },
  { label: "Approved", value: "1" },
  { label: "Rejected", value: "2" },
  { label: "Cancelled", value: "3" },
];

export const ROWS_OPTIONS = [
  { label: "12", value: 12 },
  { label: "20", value: 20 },
  { label: "50", value: 50 },
  { label: "100", value: 100 },
];

export const INIT_FILTERS = {
  date: "",
  invoiceReturnNo: "",
  patientId: "",
  payerName: "",
  status: null,
  payerType: null,
};

// ── helpers ────────────────────────────────────────────────
export const getStatusLabel = (code) =>
  statusOptions.find((s) => s.value === String(code))?.label ?? code;

export const formatCurrency = (value) =>
  `SAR ${Number(value ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
