import { CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useFinancialsQuery } from "@/features/api/financialApi";
import { useT } from "@/lib/i18n/useT";

const InvoiceHeader = ({
  validationErrors,
  isEditMode,
  invoiceNo,
  financialYear,
  setFinancialYear,
}) => {
  const t = useT("billing");
  const { data: fin } = useFinancialsQuery(undefined);

  const getOptions = (data, labelKey) =>
    data?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e[labelKey] || "-",
        value: e.id,
      })) || [];

  const financialYearOptions = getOptions(fin, "yearName");

  return (
    <CardHeader className="border-b border-gray-200 bg-white px-6 py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <img
          src="/images/logo.png"
          alt={t("invoiceComponentsB.header.logoAlt")}
          className="h-8 object-contain"
        />

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500 whitespace-nowrap">
              {t("invoiceComponentsB.header.invoiceDate")}
            </label>
            <Input
              type="date"
              name="date"
              className="border text-sm rounded-md border-gray-300 bg-white h-8 px-2.5 w-36 focus-visible:ring-1 focus-visible:ring-(--primary2) focus-visible:border-(--primary2)"
              defaultValue={new Date().toISOString().split("T")[0]}
            />
            {validationErrors.date && (
              <span className="text-red-500 text-xs">
                {validationErrors.date}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500 whitespace-nowrap">
              {t("invoiceComponentsB.header.financialYear")}
            </label>
            <select
              name="financialYear"
              className="border text-sm rounded-md border-gray-300 bg-white h-8 px-2.5 w-36 focus-visible:ring-1 focus-visible:ring-(--primary2) focus-visible:border-(--primary2)"
              value={financialYear || ""}
              onChange={(e) => setFinancialYear(e.target.value)}
            >
              <option value="">{t("invoiceComponentsB.header.selectYear")}</option>
              {financialYearOptions.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            {validationErrors.financialYear && (
              <span className="text-red-500 text-xs">
                {validationErrors.financialYear}
              </span>
            )}
          </div>

          {/* Invoice Type, Invoice Format, and Invoice Voucher are deliberately not
              user-facing fields — the billing-desk user has no finance/accounting
              background to pick a classification correctly. page.jsx resolves all three
              silently (Invoice Type via the DepartmentInvoiceTypeMapping config, Invoice
              Format by matching the resolved type, Invoice Voucher by auto-selecting the
              entity's only VoucherType row) and submits them in the payload without ever
              rendering them as something to pick. */}

          {isEditMode && (
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500 whitespace-nowrap">
                {t("invoiceComponentsB.header.invoiceNo")}
              </label>
              <Input
                name="invoiceNo"
                className="border text-sm rounded-md border-gray-300 bg-gray-50 font-medium h-8 px-2.5 w-36"
                placeholder={t("invoiceComponentsB.header.invoiceNoPlaceholder")}
                type="text"
                defaultValue={invoiceNo || ""}
                readOnly={isEditMode}
              />
              {validationErrors.invoiceNo && (
                <span className="text-red-500 text-xs">
                  {validationErrors.invoiceNo}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </CardHeader>
  );
};

export default InvoiceHeader;
