import { keySlug } from "@/lib/i18n/slug";

// `t` = useT("stock")
export const getExpiryManagementTable = (t) => [
  { header: t("expiryManagement.columns.batch"), accessor: "id" },
  { header: t("expiryManagement.columns.item"), accessor: "patient" },
  { header: t("expiryManagement.columns.vendor"), accessor: "amount" },
  { header: t("expiryManagement.columns.mfgDate"), accessor: "mode" },
  { header: t("expiryManagement.columns.expiry"), accessor: "date" },
  { header: t("expiryManagement.columns.availableQty"), accessor: "date" },
  { header: t("expiryManagement.columns.valueSar"), accessor: "date" },
  {
    header: t("expiryManagement.columns.status"),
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
          {t(`expiryManagement.status.${keySlug(row.status)}`, {
            defaultValue: row.status,
          })}
        </span>
      );
    },
  },

  {
    header: t("expiryManagement.columns.action"),
    accessor: "action",
    render: () => (
      <button className="text-blue-500 underline">{t("common.view")}</button>
    ),
  },
];
