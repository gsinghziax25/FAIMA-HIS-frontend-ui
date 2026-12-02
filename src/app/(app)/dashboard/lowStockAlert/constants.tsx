import { keySlug } from "@/lib/i18n/slug";

// `t` = useT("stock")
export const getLowStockAlertTable = (router: any, t: any) => [
  { header: t("lowStockAlert.columns.itemCode"), accessor: "id" },
  { header: t("lowStockAlert.columns.item"), accessor: "patient" },
  { header: t("lowStockAlert.columns.store"), accessor: "amount" },
  { header: t("lowStockAlert.columns.available"), accessor: "mode" },
  { header: t("lowStockAlert.columns.min"), accessor: "date" },
  { header: t("lowStockAlert.columns.max"), accessor: "date" },
  { header: t("lowStockAlert.columns.reorder"), accessor: "date" },
  { header: t("lowStockAlert.columns.suggestedPoQty"), accessor: "date" },
  { header: t("lowStockAlert.columns.preferredVendor"), accessor: "date" },
  { header: t("lowStockAlert.columns.leadDays"), accessor: "date" },
  {
    header: t("lowStockAlert.columns.status"),
    accessor: "status",
    render: (row) => {
      const color =
        row.status === "Paid"
          ? "text-green-500"
          : row.status === "Pending"
            ? "text-red-500"
            : "text-yellow-500";
      return (
        <span className={`${color} font-semibold`}>
          {t(`lowStockAlert.status.${keySlug(row.status)}`, {
            defaultValue: row.status,
          })}
        </span>
      );
    },
  },

  {
    header: t("common.actions"),
    accessor: "action",
    render: () => (
      <button className="text-blue-500 underline">{t("common.view")}</button>
    ),
  },
];
