import DataTable from "@/components/reuseableComponents/DataTable";
import { useGetQuotationDetailsByNumberQuery } from "@/features/api/inventoryTransactionsApi";
import Link from "next/link";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

export default function QuotationTab({ thBase, quotationNumber }) {
  const t = useT("stock");
  const quotationDetails = useGetQuotationDetailsByNumberQuery(123, {
    skip: !quotationNumber,
    refetchOnMountOrArgChange: true,
  });

  console.log(quotationDetails?.data, "quotationDetails");
  const tableData = quotationDetails?.data?.map((item, index) => ({
    id: item.id || item.indentItemId || index + 1,
    quotationCode: item?.quotationNo,
    quotationDate: item?.quotationDate || "--",
    items: item.items?.length || "--",
    category: item.categoryName || item.itemCategoryName || "-",
    unit: item.unitName || item.uomName || item.unit || "-",
    minStock: item.minStock ?? item.minimumStock ?? "-",
    available: item.isStockItem || "-",
    avgConsumption: item.avgConsumption ?? item.averageConsumption ?? "-",
    required: item.quantity ?? item.requiredQuantity ?? "-",
    batchStatus: item.isBatchApplicable || "-",
    isShow: Boolean(item.isShow),
    remarks: item.remarks || "-",
  }));

  const quotationColumns = [
    {
      header: t("indentsB.quotations.columns.quotationCode"),
      accessor: "quotationCode",
      headerClassName: thBase,
      render: (row) => (
        <span className="font-medium text-slate-900">
          <bdi>{row.quotationCode}</bdi>
        </span>
      ),
    },
    {
      header: t("indentsB.quotations.columns.vendorName"),
      accessor: "vendorName",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-900">{row.vendorName}</span>,
    },

    {
      header: t("indentsB.quotations.columns.quotationDate"),
      accessor: "quotationDate",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700">
          <bdi>{row.quotationDate}</bdi>
        </span>
      ),
    },
    {
      header: t("indentsB.quotations.columns.validUntil"),
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700">
          <bdi>{row.drugLicense}</bdi>
        </span>
      ),
    },
    {
      header: t("indentsB.quotations.columns.items"),
      accessor: "items",
      headerClassName: thBase,
      render: (row) => (
        <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          <bdi>{row.items}</bdi>
        </span>
      ),
    },
    {
      header: t("indentsB.quotations.columns.status"),
      accessor: "rfqStatus",
      headerClassName: thBase,
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            row.rfqStatus === "Received"
              ? "bg-emerald-100 text-emerald-700"
              : row.rfqStatus === "Negotiating"
              ? "bg-blue-100 text-blue-700"
              : row.rfqStatus === "Pending"
              ? "bg-amber-100 text-amber-700"
              : "bg-slate-100 text-slate-700"
          }`}
        >
          {typeof row.rfqStatus === "string"
            ? t(`indentsB.rfqStatus.${keySlug(row.rfqStatus)}`, {
                defaultValue: row.rfqStatus,
              })
            : row.rfqStatus}
        </span>
      ),
    },
    {
      header: t("indentsB.quotations.columns.action"),
      accessor: "action",
      headerClassName: thBase,
      render: (row) => (
        <Link href={`/dashboard/indents/vendor/${row.id}`}>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            {t("common.view")}
          </button>
        </Link>
      ),
    },
  ];

  return (
    <div>
      <DataTable
        columns={quotationColumns}
        data={tableData}
        pageName={t("indentsB.quotations.tableName")}
      />
    </div>
  );
}
