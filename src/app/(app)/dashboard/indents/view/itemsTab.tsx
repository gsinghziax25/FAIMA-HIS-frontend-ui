import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";

export default function ItemsTab({
  itemsDetails = [],
  thBase,
  loading = false,
}) {
  const t = useT("stock");
  const itemRows = itemsDetails.map((item, index) => ({
    id: item.id || item.indentItemId || index + 1,
    serialNumber: index + 1,
    typeName: item?.typeName || "--",
    name: item.typeName || item.name || "-",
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

  const itemColumns = [
    {
      header: t("indentsB.items.columns.item"),
      accessor: "name",
      headerClassName: thBase,
      render: (row) => (
        <span className="font-medium text-slate-900">{row.name}</span>
      ),
    },
    {
      header: t("indentsB.items.columns.type"),
      accessor: "typeName",
      headerClassName: thBase,
      render: (row) => (
        <span className="font-medium text-slate-900">{row.typeName}</span>
      ),
    },
    {
      header: t("indentsB.items.columns.category"),
      accessor: "category",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700">{row.category}</span>,
    },
    {
      header: t("indentsB.items.columns.unit"),
      accessor: "unit",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700">{row.unit}</span>,
    },
    // {
    //   header: "Min Stock",
    //   accessor: "minStock",
    //   headerClassName: thBase,
    //   render: (row) => <span className="text-slate-700">{row.minStock}</span>,
    // },
    // {
    //   header: "Available",
    //   accessor: "available",
    //   headerClassName: thBase,
    //   render: (row) => {
    //     const isAvailable =
    //       row?.available === true || row?.available === "true";

    //     return (
    //       <span
    //         className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
    //           isAvailable
    //             ? "bg-emerald-100 text-emerald-700"
    //             : "bg-red-100 text-red-700"
    //         }`}
    //       >
    //         {isAvailable ? "Yes" : "No"}
    //       </span>
    //     );
    //   },
    // },
    // {
    //   header: "Avg Consumption",
    //   accessor: "avgConsumption",
    //   headerClassName: thBase,
    //   render: (row) => (
    //     <span className="text-slate-700">{row.avgConsumption}</span>
    //   ),
    // },
    {
      header: t("indentsB.items.columns.required"),
      accessor: "required",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700">
          <bdi>{row.required}</bdi>
        </span>
      ),
    },
    {
      header: t("indentsB.items.columns.batchStatus"),
      accessor: "batchStatus",
      headerClassName: thBase,
      render: (row) => {
        const isBatchApplicable =
          row?.isBatchApplicable === true || row?.isBatchApplicable === "true";

        return (
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              isBatchApplicable
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {isBatchApplicable ? t("common.yes") : t("common.no")}
          </span>
        );
      },
    },
    {
      header: t("indentsB.items.columns.remarks"),
      accessor: "remarks",
      headerClassName: thBase,
      render: (row) => {
        const remarks = row?.remarks || "";
        const words = remarks.trim().split(/\s+/);

        const shortRemarks =
          words.length > 5 ? `${words.slice(0, 5).join(" ")}...` : remarks;

        return (
          <span
            className="text-slate-400 cursor-help"
            title={remarks || t("indentsB.items.noRemarks")}
          >
            {shortRemarks}
          </span>
        );
      },
    },
  ];
  return (
    <div>
      <DataTable
        columns={itemColumns}
        data={itemRows}
        pageName={t("indentsB.items.tableName")}
        loading={loading}
      />
    </div>
  );
}
