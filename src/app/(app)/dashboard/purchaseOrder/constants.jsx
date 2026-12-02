import { FiEye } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

export const getPurchaseOrderTable = (router, Badge, t) => [
  {
    header: "",
    accessor: "select",
    allowFilter: false,
    render: (row) => (
      <input
        type="checkbox"
        aria-label={t("purchaseOrder.list.selectRow", { number: row.poNumber })}
        className="h-4 w-4 accent-[#446986]"
      />
    ),
  },
  {
    header: t("purchaseOrder.list.columns.poNumber"),
    accessor: "poNumber",
    sortable: true,
    render: (row) => <bdi className="text-[#446986]">{row.poNumber}</bdi>,
  },
  {
    header: t("purchaseOrder.list.columns.date"),
    accessor: "poDate",
    sortable: true,
    render: (row) =>
      row.poDate ? new Date(row.poDate).toLocaleDateString("en-CA") : "-",
  },
  { header: t("purchaseOrder.list.columns.vendor"), accessor: "vendor" },
  {
    header: t("purchaseOrder.list.columns.indent"),
    accessor: "indent",
    render: (row) => <bdi className="text-[#446986]">{row.indent}</bdi>,
  },
  { header: t("purchaseOrder.list.columns.department"), accessor: "department" },

  { header: t("purchaseOrder.list.columns.items"), accessor: "items" },
  {
    header: t("purchaseOrder.list.columns.expected"),
    accessor: "expectedDate",
    sortable: true,
    render: (row) =>
      row.expectedDate
        ? new Date(row.expectedDate).toLocaleDateString("en-CA")
        : "-",
  },
  {
    header: t("purchaseOrder.list.columns.amount"),
    accessor: "netAmount",
    sortable: true,
    render: (row) => (
      <bdi>{Number(row.netAmount || 0).toLocaleString("en-US")}</bdi>
    ),
  },
  {
    header: t("purchaseOrder.list.columns.status"),
    accessor: "status",
    sortable: true,
    render: (row) => {
      const status = row.status?.toLowerCase();

      const colorMap = {
        approved: "border-green-200 bg-green-50 text-green-600",
        sent: "border-blue-200 bg-blue-50 text-blue-600",
        "partially received": "border-orange-200 bg-orange-50 text-orange-600",
        closed: "border-gray-200 bg-gray-50 text-gray-500",
      };

      return (
        <Badge className={colorMap[status]}>
          {row.status
            ? t(`purchaseOrder.status.${keySlug(row.status)}`, { defaultValue: row.status })
            : "-"}
        </Badge>
      );
    },
  },
  {
    header: t("common.actions"),
    render: (row) => (
      <button
        type="button"
        title={t("purchaseOrder.list.viewOrder")}
        aria-label={t("purchaseOrder.list.viewOrderNumber", { number: row.poNumber })}
        className="text-gray-500 transition hover:scale-110 hover:text-[#446986]"
        onClick={() =>
          router.push(`/dashboard/purchaseOrder/view?purchaseOrderId=${row.id}`)
        }
      >
        <FiEye className="h-5 w-5" />
      </button>
    ),
  },
];
