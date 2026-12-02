"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiPrinter, FiFileText } from "react-icons/fi";
import { useLazyArAgingQuery } from "@/features/api/financeReceivableApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const toLocalIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (iso, lang) =>
  new Date(iso.length > 10 ? iso : `${iso}T00:00:00`).toLocaleDateString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// Buckets are days *past due*, not days since the invoice was raised — an invoice on 60-day terms
// isn't overdue on day 30, and colouring it as such would misrepresent collections.
// Bucket labels come from the dictionary by key (financeArAging.buckets.<key>).
const BUCKETS = [
  { key: "current", tone: "text-gray-700" },
  { key: "days1To30", tone: "text-gray-700" },
  { key: "days31To60", tone: "text-amber-700" },
  { key: "days61To90", tone: "text-orange-700" },
  { key: "over90", tone: "text-red-700" },
];

const FinanceArAgingPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { user } = useAuth();
  const [asOfDate, setAsOfDate] = useState(toLocalIso(new Date()));
  const [hasGenerated, setHasGenerated] = useState(false);

  const [triggerReport, { data: response, isFetching }] = useLazyArAgingQuery();

  const handleGetReport = () => {
    setHasGenerated(true);
    triggerReport(asOfDate);
  };

  const result = hasGenerated ? response?.data : undefined;
  const rows = result?.rows ?? [];
  const totals = result?.totals;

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
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeArAging.title")}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t("financeArAging.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeArAging.asOf")}
            <input
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <Button variant="primary" onClick={handleGetReport} disabled={isFetching}>
            <FiFileText className="w-5 h-5" /> {t("financeArAging.getReport")}
          </Button>
          <Button variant="danger" onClick={() => window.print()} disabled={!hasGenerated || isFetching}>
            <FiPrinter className="w-5 h-5" /> {t("common.print")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard/financeReceivables`)}>
            {t("financeArAging.openItems")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeArAging.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-6 print:border-none print:rounded-none print:p-0 print:shadow-none">
        {!hasGenerated ? (
          <div className="py-16 text-center text-sm text-gray-400 print:hidden">
            <Trans t={t} i18nKey="financeArAging.prompt" components={{ b: <span className="font-medium text-gray-600" /> }} />
          </div>
        ) : isFetching ? (
          <div className="py-16 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : (
          <>
            <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
              {tenantName && <div className="text-lg font-bold uppercase tracking-wide text-gray-900">{tenantName}</div>}
              {entityName && <div className="text-sm text-gray-600">{entityName}</div>}
              <div className="text-base font-semibold uppercase tracking-[0.2em] mt-2 text-gray-800 rtl:tracking-normal">
                {t("financeArAging.reportTitle")}
              </div>
              <div className="text-sm text-gray-500">{t("financeArAging.asOfLabel")} <bdi>{formatDate(asOfDate, lang)}</bdi></div>
            </div>

            {rows.length === 0 ? (
              <div className="py-10 text-center text-sm text-gray-400">{t("financeArAging.empty")}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b-2 border-gray-300">
                      <th className="p-2.5 text-start">{t("financeArAging.columns.payer")}</th>
                      {BUCKETS.map((b) => (
                        <th key={b.key} className="p-2.5 text-end">
                          {t(`financeArAging.buckets.${b.key}`)}
                        </th>
                      ))}
                      <th className="p-2.5 text-end">{t("financeArAging.columns.total")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={row.payerExternalId ?? `unidentified-${i}`} className="border-t border-gray-200">
                        <td className="p-2.5 font-medium text-gray-800">{row.payerName}</td>
                        {BUCKETS.map((b) => (
                          <td key={b.key} className={`p-2.5 text-end tabular-nums ${b.tone}`}>
                            {Number(row[b.key]) > 0 ? <bdi>{formatAmount(row[b.key])}</bdi> : <span className="text-gray-300">—</span>}
                          </td>
                        ))}
                        <td className="p-2.5 text-end tabular-nums font-semibold text-gray-900">
                          <bdi>{formatAmount(row.total)}</bdi>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-gray-800 font-semibold">
                      <td className="p-2.5">{t("financeArAging.columns.total")}</td>
                      {BUCKETS.map((b) => (
                        <td key={b.key} className="p-2.5 text-end tabular-nums">
                          <bdi>{formatAmount(totals?.[b.key])}</bdi>
                        </td>
                      ))}
                      <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(totals?.total)}</bdi></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}

            <div className="mt-10 text-center text-[11px] text-gray-400">{t("financeArAging.printedOn")} <bdi>{new Date().toLocaleString(dateLocale(lang))}</bdi></div>
          </>
        )}
      </div>
    </div>
  );
};

export default FinanceArAgingPage;
