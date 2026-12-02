"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiPrinter, FiFileText } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import { useLazyVatReturnQuery } from "@/features/api/financeReportsApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";

const toLocalIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const startOfQuarterIso = () => {
  const now = new Date();
  return toLocalIso(new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1));
};
const todayIso = () => toLocalIso(new Date());

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (iso, lang) =>
  new Date(iso.length > 10 ? iso : `${iso}T00:00:00`).toLocaleDateString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// The filing source document. Only Posted vouchers carrying an explicit VAT code are counted —
// see IVatReturnReportService for why inferring VAT from "any line hitting a VAT account" would be
// the wrong call for a tax return.
const FinanceVatReturnPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { user } = useAuth();
  const [dateFrom, setDateFrom] = useState(startOfQuarterIso());
  const [dateTill, setDateTill] = useState(todayIso());
  const [hasGenerated, setHasGenerated] = useState(false);

  const [triggerReport, { data: response, isFetching }] = useLazyVatReturnQuery();

  const handleGetReport = () => {
    setHasGenerated(true);
    triggerReport({ dateFrom, dateTill });
  };

  const result = hasGenerated ? response?.data : undefined;
  const netPayable = Number(result?.netVatPayable ?? 0);
  const isPayable = netPayable >= 0;

  const tenantName = user?.userData?.user?.tenantName;
  const entityName = user?.userData?.user?.entityName;

  return (
    <div className="bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 print:mt-0 print:bg-white w-full p-4 md:p-6 print:p-0">
      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 12mm;
          }
        }
      `}</style>

      <div className="flex items-center gap-2 justify-between flex-wrap mb-6 print:hidden">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeVatReturn.title")}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t("financeVatReturn.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeVatReturn.from")}
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeVatReturn.to")}
            <input
              type="date"
              value={dateTill}
              onChange={(e) => setDateTill(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <Button variant="primary" onClick={handleGetReport} disabled={isFetching}>
            <FiFileText className="w-5 h-5" /> {t("financeVatReturn.getReport")}
          </Button>
          <Button variant="danger" onClick={() => window.print()} disabled={!hasGenerated || isFetching}>
            <FiPrinter className="w-5 h-5" /> {t("common.print")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeVatReturn.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-6 print:border-none print:rounded-none print:p-0 print:shadow-none">
        {!hasGenerated ? (
          <div className="py-16 text-center text-sm text-gray-400 print:hidden">
            <Trans t={t} i18nKey="financeVatReturn.prompt" components={{ strong: <span className="font-medium text-gray-600" /> }} />
          </div>
        ) : isFetching ? (
          <div className="py-16 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : (
          <>
            <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
              {tenantName && <div className="text-lg font-bold uppercase tracking-wide text-gray-900">{tenantName}</div>}
              {entityName && <div className="text-sm text-gray-600">{entityName}</div>}
              <div className="text-base font-semibold uppercase tracking-[0.2em] rtl:tracking-normal mt-2 text-gray-800">{t("financeVatReturn.title")}</div>
              <div className="text-sm text-gray-500">{t("financeVatReturn.forPeriod", { from: formatDate(dateFrom, lang), to: formatDate(dateTill, lang) })}</div>
            </div>

            {result?.codes?.length === 0 ? (
              <div className="py-10 text-center text-sm text-gray-400">
                {t("financeVatReturn.noTransactions")}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto mb-6">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b-2 border-gray-300">
                        <th className="p-2.5 text-start">{t("financeVatReturn.columns.vatCode")}</th>
                        <th className="p-2.5 text-end">{t("financeVatReturn.columns.rate")}</th>
                        <th className="p-2.5 text-end">{t("financeVatReturn.columns.salesNet")}</th>
                        <th className="p-2.5 text-end">{t("financeVatReturn.columns.outputVat")}</th>
                        <th className="p-2.5 text-end">{t("financeVatReturn.columns.purchasesNet")}</th>
                        <th className="p-2.5 text-end">{t("financeVatReturn.columns.inputVat")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result?.codes?.map((c) => (
                        <tr key={c.vatMasterId} className="border-t border-gray-200">
                          <td className="p-2.5">
                            <div className="font-medium text-gray-800">{c.vatCode}</div>
                            <div className="text-xs text-gray-500">{c.vatName}</div>
                          </td>
                          <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(c.rate)}%</bdi></td>
                          <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(c.outputTaxableBase)}</bdi></td>
                          <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(c.outputVat)}</bdi></td>
                          <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(c.inputTaxableBase)}</bdi></td>
                          <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(c.inputVat)}</bdi></td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-gray-800 font-semibold">
                        <td className="p-2.5" colSpan={2}>{t("financeVatReturn.total")}</td>
                        <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(result?.totalOutputTaxableBase)}</bdi></td>
                        <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(result?.totalOutputVat)}</bdi></td>
                        <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(result?.totalInputTaxableBase)}</bdi></td>
                        <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(result?.totalInputVat)}</bdi></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div
                  className={`flex justify-between items-center border-t-4 border-double border-gray-800 pt-2 mb-6 text-base font-bold ${
                    isPayable ? "text-red-700" : "text-emerald-700"
                  }`}
                >
                  <span>{isPayable ? t("financeVatReturn.netPayable") : t("financeVatReturn.netRefundable")}</span>
                  <span className="tabular-nums"><bdi>{formatAmount(Math.abs(netPayable))}</bdi></span>
                </div>

                <div className="text-xs font-semibold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-2">
                  {t("financeVatReturn.supportingTransactions")}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-300">
                        <th className="p-2 text-start">{t("financeVatReturn.details.date")}</th>
                        <th className="p-2 text-start">{t("financeVatReturn.details.voucher")}</th>
                        <th className="p-2 text-start">{t("financeVatReturn.details.source")}</th>
                        <th className="p-2 text-start">{t("financeVatReturn.details.vatCode")}</th>
                        <th className="p-2 text-start">{t("financeVatReturn.details.direction")}</th>
                        <th className="p-2 text-start">{t("financeVatReturn.details.account")}</th>
                        <th className="p-2 text-end">{t("financeVatReturn.details.net")}</th>
                        <th className="p-2 text-end">{t("financeVatReturn.details.vat")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result?.details?.map((d, i) => (
                        <tr key={`${d.voucherId}-${i}`} className="border-t border-gray-100">
                          <td className="p-2 whitespace-nowrap">{formatDate(d.voucherDate, lang)}</td>
                          <td className="p-2">
                            <Link
                              href={`/dashboard/financeVouchers/${d.voucherId}`}
                              className="font-medium text-primary hover:underline print:text-gray-800 print:no-underline"
                            >
                              <bdi>{d.voucherNumber}</bdi>
                            </Link>
                          </td>
                          <td className="p-2 text-gray-600">{d.sourceDocumentNumber ?? d.sourceModule ?? t("financeVatReturn.manual")}</td>
                          <td className="p-2">{d.vatCode}</td>
                          <td className="p-2">
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                                d.direction === "Output" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {t(`financeVatReturn.direction.${keySlug(d.direction)}`, { defaultValue: d.direction })}
                            </span>
                          </td>
                          <td className="p-2 text-gray-600"><bdi>{d.accountCode} - {d.accountName}</bdi></td>
                          <td className="p-2 text-end tabular-nums"><bdi>{formatAmount(d.taxableBase)}</bdi></td>
                          <td className="p-2 text-end tabular-nums"><bdi>{formatAmount(d.vatAmount)}</bdi></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            <div className="mt-10 text-center text-[11px] text-gray-400">{t("financeVatReturn.printedOn")} <bdi>{new Date().toLocaleString(dateLocale(lang))}</bdi></div>
          </>
        )}
      </div>
    </div>
  );
};

export default FinanceVatReturnPage;
