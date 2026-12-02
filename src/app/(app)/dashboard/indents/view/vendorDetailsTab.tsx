import DataTable from "@/components/reuseableComponents/DataTable";
import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

export default function VendorDetailTab({ thBase, vendorsDetails = [] }) {
  const t = useT("stock");
  console.log(vendorsDetails, "vendorsDetails");
  const vendorRows = vendorsDetails.map((item, index) => ({
    id: item.id || item.indentItemId || index + 1,
    vendorCode: index + 1,
    vendorName: item.vendorName || "-",
    email: item.email || "--",
    phone: item.mobileNo || "--",
    gst: item.vatRegistrationNo || "-",
    commercialRegNo: item.commercialRegNo || "-",
    mapping: item.vendorTypeName || "-",
    rfqStatus: item.quantity ?? item.requiredQuantity ?? "-",
  }));

  const vendorColumns = [
    {
      header: t("indentsB.vendors.columns.vendorName"),
      accessor: "vendorName",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-blue-600 hover:underline">{row.vendorName}</span>
      ),
    },
    {
      header: t("indentsB.vendors.columns.email"),
      accessor: "email",
      headerClassName: thBase,
      render: (row) => (
        <a
          href={`mailto:${row.email}`}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
        >
          <Mail className="h-4 w-4 text-gray-500" />
          <bdi>{row.email}</bdi>
        </a>
      ),
    },
    {
      header: t("indentsB.vendors.columns.phone"),
      accessor: "phone",
      headerClassName: thBase,
      render: (row) => (
        <a
          href={`tel:${row.phone}`}
          className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
        >
          <Phone className="h-4 w-4 text-slate-500" />
          <bdi>{row.phone}</bdi>
        </a>
      ),
    },
    {
      header: t("indentsB.vendors.columns.vatRegistrationNo"),
      accessor: "gst",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700">
          <bdi>{row.gst}</bdi>
        </span>,
    },
    {
      header: t("indentsB.vendors.columns.commercialRegNo"),
      accessor: "commercialRegNo",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700">
          <bdi>{row.commercialRegNo}</bdi>
        </span>
      ),
    },
    {
      header: t("indentsB.vendors.columns.mapping"),
      accessor: "mapping",
      headerClassName: thBase,
      render: (row) => (
        <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          {row.mapping}
        </span>
      ),
    },
    {
      header: t("indentsB.vendors.columns.rfqStatus"),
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
          {typeof row.rfqStatus === "string" ? (
            t(`indentsB.rfqStatus.${keySlug(row.rfqStatus)}`, {
              defaultValue: row.rfqStatus,
            })
          ) : (
            <bdi>{row.rfqStatus}</bdi>
          )}
        </span>
      ),
    },
    {
      header: t("indentsB.vendors.columns.action"),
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
        columns={vendorColumns}
        data={vendorRows}
        pageName={t("indentsB.vendors.tableName")}
      />
    </div>
  );
}
