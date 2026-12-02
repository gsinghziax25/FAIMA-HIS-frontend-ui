"use client";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";

const ServiceReturnTable = ({
  returnDownloadResponse,
  services = [],
  selectedServices,
  setSelectedServices,
  isLoading = false,
  calculations = {},
}: any) => {
  const t = useT("billing");
  const isEditable = !!setSelectedServices && !!selectedServices;
  const activeSelectedServices = selectedServices || [];

  const returnDownloadServices =
    returnDownloadResponse?.data?.invoiceReturnServices ??
    returnDownloadResponse?.data?.services ??
    returnDownloadResponse?.services ??
    (Array.isArray(returnDownloadResponse) ? returnDownloadResponse : []);

  const returnSummary =
    returnDownloadResponse?.data?.invoiceReturn ??
    returnDownloadResponse?.data ??
    returnDownloadResponse ??
    {};

  const sum = (arr, fn) =>
    arr?.reduce((acc, item) => acc + (fn(item) || 0), 0) ?? 0;

  const totalService = sum(
    services,
    (i) =>
      (Number(i?.rate || i?.serviceAmount) || 0) * (Number(i?.quantity) || 1)
  );

  const totalDiscount = sum(services, (i) =>
    sum(i?.discount, (d) => Number(d?.invoiceServiceDiscountAmount))
  );

  const totalTax = sum(services, (i) =>
    sum(i?.taxes, (t) => Number(t?.invoiceServiceTaxAmount))
  );

  const getVal = (key, fallback) =>
    Number(returnSummary[key] ?? calculations[key] ?? fallback) || 0;

  const calc = {
    totalServiceValue: getVal("totalServiceValue", totalService),
    totalDiscountValue: getVal("totalDiscountValue", totalDiscount),
    totalTaxableValue: getVal(
      "totalTaxableValue",
      totalService - totalDiscount
    ),
    totalTaxValue: getVal("totalTaxValue", totalTax),
    totalInvoiceReturnValue:
      Number(
        returnSummary.totalInvoiceReturnValue ??
          returnSummary.totalValue ??
          calculations.totalInvoiceReturnValue ??
          totalService - totalDiscount + totalTax
      ) || 0,
  };

  const isSelected = (id) => activeSelectedServices.some((s) => s.id === id);

  const handleServiceToggle = (service) => {
    if (!setSelectedServices) return;
    setSelectedServices(
      isSelected(service.id)
        ? activeSelectedServices.filter((s) => s.id !== service.id)
        : [
            ...activeSelectedServices,
            { ...service, returnQty: service.quantity || 1 },
          ]
    );
  };

  const columns = [
    ...(isEditable
      ? [
          {
            header: t("invoiceComponentsB.returnTable.select"),
            accessor: "select",
            render: (row) => (
              <input
                type="checkbox"
                checked={isSelected(row.id)}
                onChange={() => handleServiceToggle(row)}
                className="w-4 h-4 cursor-pointer"
              />
            ),
          },
        ]
      : []),
    {
      header: t("invoiceComponentsB.returnTable.serviceName"),
      accessor: "serviceName",
      render: (row) =>
        row?.serviceName ??
        returnDownloadServices.find(
          (i) =>
            String(i?.id || i?.invoiceReturnServiceId) ===
            String(row?.id || row?.invoiceReturnServiceId)
        )?.serviceName ??
        "-",
    },
    {
      header: t("invoiceComponentsB.returnTable.quantity"),
      accessor: "quantity",
      render: (row) => row.quantity || 0,
    },
    {
      header: t("invoiceComponentsB.returnTable.rate"),
      accessor: "rate",
      render: (row) => `SAR ${(row.rate || 0).toFixed(2)}`,
    },
    {
      header: t("invoiceComponentsB.returnTable.discountPct"),
      accessor: "discount",
      render: (row) =>
        row.discount?.length ? (
          <div className="text-xs">
            {row.discount.map((d, i) => (
              <div key={i}>
                {d.invoiceServiceAmount > 0
                  ? (
                      (d.invoiceServiceDiscountAmount /
                        d.invoiceServiceAmount) *
                      100
                    ).toFixed(2)
                  : 0}
                %
              </div>
            ))}
          </div>
        ) : (
          "0%"
        ),
    },
    {
      header: t("invoiceComponentsB.returnTable.taxPct"),
      accessor: "tax",
      render: (row) =>
        row.taxes?.length ? (
          <div className="text-xs">
            {row.taxes.map((t, i) => (
              <div key={i}>
                {t.name} ({t.taxRate}%)
              </div>
            ))}
          </div>
        ) : (
          `${row.taxPercent || row.tax || 0}%`
        ),
    },
    {
      header: t("invoiceComponentsB.returnTable.returnAmount"),
      accessor: "amount",
      render: (row) => `SAR ${(row.rate || 0).toFixed(2)}`,
    },
  ];

  const summaryData = [
    {
      key: "subtotal",
      label: t("invoiceComponentsB.returnTable.subtotal"),
      amount: calc.totalServiceValue,
    },
    {
      key: "totalDiscount",
      label: t("invoiceComponentsB.returnTable.totalDiscount"),
      amount: calc.totalDiscountValue,
    },
    {
      key: "taxableAmount",
      label: t("invoiceComponentsB.returnTable.taxableAmount"),
      amount: calc.totalTaxableValue,
    },
    {
      key: "totalTax",
      label: t("invoiceComponentsB.returnTable.totalTax"),
      amount: calc.totalTaxValue,
    },
    {
      key: "grandTotal",
      label: t("invoiceComponentsB.returnTable.grandTotal"),
      amount: calc.totalInvoiceReturnValue,
      isTotal: true,
    },
  ];

  const summaryColumns = [
    {
      header: t("invoiceComponentsB.returnTable.summary"),
      accessor: "label",
      render: (row) => (
        <span className={row.isTotal ? "font-bold" : ""}>{row.label}</span>
      ),
    },
    {
      header: t("invoiceComponentsB.returnTable.amount"),
      accessor: "amount",
      render: (row) => (
        <span
          className={`font-semibold ${row.isTotal ? "text-primary text-lg" : row.key === "totalDiscount" ? "text-red-600" : "text-gray-700"}`}
        >
          {row.key === "totalDiscount" ? "- " : ""}SAR{" "}
          <bdi>{row.amount.toFixed(2)}</bdi>
        </span>
      ),
    },
  ];

  const tableProps = {
    height: "auto",
    cardShow: "true",
    notfound: undefined,
    showSearchAndFilter: false,
  };

  if (isLoading || !services?.length) {
    return (
      <div className="px-6 mb-8">
        <h3 className="text-2xl text-primary font-semibold mb-6">
          {t("invoiceComponentsB.returnTable.title")}
        </h3>
        <p className="text-center py-8 text-gray-500">
          {isLoading
            ? t("invoiceComponentsB.returnTable.loading")
            : t("invoiceComponentsB.returnTable.empty")}
        </p>
      </div>
    );
  }

  return (
    <>
      <h3 className="text-2xl text-primary font-semibold mb-6 px-6">
        {t("invoiceComponentsB.returnTable.title")}
      </h3>
      <div className="px-6 mb-8 md:grid md:grid-cols-3 gap-4">
        <div className="col-span-2">
          <DataTable
            columns={columns}
            data={services}
            {...tableProps}
            variant={undefined}
          />
        </div>
        <div className="col-span-1">
          <DataTable
            columns={summaryColumns}
            data={summaryData}
            {...tableProps}
            variant="summary"
          />
        </div>
      </div>
    </>
  );
};

export default ServiceReturnTable;
