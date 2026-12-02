"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import Select from "@/components/ui/Select";
import { GiExitDoor } from "react-icons/gi";
import { FiPrinter, FiFileText } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import {
  useCostCentresQuery,
  useAnalysisCodesQuery,
  useCashAllocationCodesQuery,
} from "@/features/api/financeSimpleMastersApi";
import {
  useLazyDimensionGLByCostCentreQuery,
  useLazyDimensionGLByAnalysisCodeQuery,
  useLazyDimensionGLByCashAllocationQuery,
} from "@/features/api/financeReportsApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

const toLocalIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const startOfMonthIso = () => {
  const d = new Date();
  return toLocalIso(new Date(d.getFullYear(), d.getMonth(), 1));
};
const todayIso = () => toLocalIso(new Date());

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (iso, lang) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(dateLocale(lang), { day: "2-digit", month: "short", year: "numeric" });

// Values are what the page switches on; labels are translated at render.
const DIMENSION_VALUES = ["costCentre", "analysisCode", "cashAllocation"];

// Ported from legacy REMS RptGLCC.aspx — a GL breakdown filtered by whichever breakup
// dimension the voucher lines already carry. Found missing during a legacy-vs-built
// cross-check (2026-07-27). Same on-demand "Get Report" + print-style pattern as Trial
// Balance/Ledger.
const FinanceGLByDimensionPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { user } = useAuth();
  const [dimension, setDimension] = useState("costCentre");
  const [valueId, setValueId] = useState("");
  const [dateFrom, setDateFrom] = useState(startOfMonthIso());
  const [dateTill, setDateTill] = useState(todayIso());
  const [hasGenerated, setHasGenerated] = useState(false);

  const { data: costCentresResp } = useCostCentresQuery();
  const { data: analysisCodesResp } = useAnalysisCodesQuery();
  const { data: cashAllocResp } = useCashAllocationCodesQuery();

  const valueOptions = useMemo(() => {
    const source =
      dimension === "costCentre" ? costCentresResp?.data
      : dimension === "analysisCode" ? analysisCodesResp?.data
      : cashAllocResp?.data;
    return (source ?? []).map((x) => ({ label: `${x.code} - ${x.name}`, value: x.id }));
  }, [dimension, costCentresResp, analysisCodesResp, cashAllocResp]);

  const [triggerByCostCentre, byCostCentreState] = useLazyDimensionGLByCostCentreQuery();
  const [triggerByAnalysisCode, byAnalysisCodeState] = useLazyDimensionGLByAnalysisCodeQuery();
  const [triggerByCashAllocation, byCashAllocationState] = useLazyDimensionGLByCashAllocationQuery();

  const activeState =
    dimension === "costCentre" ? byCostCentreState
    : dimension === "analysisCode" ? byAnalysisCodeState
    : byCashAllocationState;

  const handleGetReport = () => {
    if (!valueId) return;
    setHasGenerated(true);
    if (dimension === "costCentre") triggerByCostCentre({ costCentreId: valueId, dateFrom, dateTill });
    else if (dimension === "analysisCode") triggerByAnalysisCode({ analysisCodeId: valueId, dateFrom, dateTill });
    else triggerByCashAllocation({ cashAllocationCodeId: valueId, dateFrom, dateTill });
  };

  const result = hasGenerated ? activeState.data?.data : undefined;
  const isFetching = activeState.isFetching;
  const balanced = result ? Number(result.totalDebit).toFixed(2) === Number(result.totalCredit).toFixed(2) : true;

  const tenantName = user?.userData?.user?.tenantName;
  const entityName = user?.userData?.user?.entityName;
  const dimensionOptions = DIMENSION_VALUES.map((v) => ({ value: v, label: t(`financeGLByDimension.dimensions.${v}`) }));
  const dimensionLabel = dimensionOptions.find((d) => d.value === dimension)?.label;

  return (
    <div className="bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 print:mt-0 print:bg-white w-full p-4 md:p-6 print:p-0">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 14mm;
          }
        }
      `}</style>

      <div className="flex items-center gap-2 justify-between flex-wrap mb-6 print:hidden">
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeGLByDimension.title")}</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="w-44">
            <Select
              options={dimensionOptions}
              value={dimension}
              onChange={(val) => {
                setDimension(val);
                setValueId("");
                setHasGenerated(false);
              }}
              placeholder={t("financeGLByDimension.dimension")}
            />
          </div>
          <div className="w-64">
            <Select
              options={valueOptions}
              value={valueId}
              onChange={(val) => {
                setValueId(val);
                setHasGenerated(false);
              }}
              placeholder={t("financeGLByDimension.selectDimension", { dimension: dimensionLabel })}
              searchable
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeGLByDimension.from")}
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeGLByDimension.till")}
            <input
              type="date"
              value={dateTill}
              onChange={(e) => setDateTill(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <Button variant="primary" onClick={handleGetReport} disabled={isFetching || !valueId}>
            <FiFileText className="w-5 h-5" /> {t("financeGLByDimension.getReport")}
          </Button>
          <Button variant="danger" onClick={() => window.print()} disabled={!hasGenerated || isFetching}>
            <FiPrinter className="w-5 h-5" /> {t("common.print")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeGLByDimension.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-6 print:border-none print:rounded-none print:p-0 print:shadow-none">
        {!hasGenerated ? (
          <div className="py-16 text-center text-sm text-gray-400 print:hidden">
            <Trans t={t} i18nKey="financeGLByDimension.prompt" components={{ strong: <span className="font-medium text-gray-600" /> }} />
          </div>
        ) : isFetching ? (
          <div className="py-16 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : (
          <>
            <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
              {tenantName && <div className="text-lg font-bold uppercase tracking-wide text-gray-900">{tenantName}</div>}
              {entityName && <div className="text-sm text-gray-600">{entityName}</div>}
              <div className="text-base font-semibold uppercase tracking-[0.2em] rtl:tracking-normal mt-2 text-gray-800">{t("financeGLByDimension.reportTitle", { dimension: dimensionLabel })}</div>
              <div className="text-sm text-gray-700 font-medium mt-1">
                <bdi>{result?.dimensionValueCode} - {result?.dimensionValueName}</bdi>
              </div>
              <div className="text-sm text-gray-500">
                {t("financeGLByDimension.dateRange", { from: formatDate(dateFrom, lang), to: formatDate(dateTill, lang) })}
              </div>
            </div>

            {(result?.rows ?? []).length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-400">{t("financeGLByDimension.noTransactions")}</div>
            ) : (
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-800 text-start text-xs uppercase tracking-wide rtl:tracking-normal text-gray-600">
                    <th className="py-2 pe-2">{t("financeGLByDimension.columns.accountCode")}</th>
                    <th className="py-2 pe-2">{t("financeGLByDimension.columns.accountName")}</th>
                    <th className="py-2 ps-2 text-end w-32">{t("financeGLByDimension.columns.debit")}</th>
                    <th className="py-2 ps-2 text-end w-32">{t("financeGLByDimension.columns.credit")}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => (
                    <tr key={row.accountId} className="border-t border-gray-100">
                      <td className="py-1.5 pe-2 text-gray-700"><bdi>{row.accountCode}</bdi></td>
                      <td className="py-1.5 pe-2 text-gray-700">{row.accountName}</td>
                      <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800">
                        {row.debit > 0 ? <bdi>{formatAmount(row.debit)}</bdi> : ""}
                      </td>
                      <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800">
                        {row.credit > 0 ? <bdi>{formatAmount(row.credit)}</bdi> : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-800 font-bold text-base">
                    <td colSpan={2} className="pt-2 pe-2 text-end">
                      {t("financeGLByDimension.total")}
                    </td>
                    <td className="pt-2 ps-2 text-end tabular-nums"><bdi>{formatAmount(result?.totalDebit)}</bdi></td>
                    <td className="pt-2 ps-2 text-end tabular-nums"><bdi>{formatAmount(result?.totalCredit)}</bdi></td>
                  </tr>
                </tfoot>
              </table>
            )}

            <div className={`mt-3 text-end text-sm font-medium ${balanced ? "text-emerald-600" : "text-amber-600"}`}>
              {balanced ? t("financeGLByDimension.balanced") : t("financeGLByDimension.outOfBalance")}
            </div>

            <div className="mt-10 text-center text-[11px] text-gray-400">{t("financeGLByDimension.printedOn")} <bdi>{new Date().toLocaleString(dateLocale(lang))}</bdi></div>
          </>
        )}
      </div>
    </div>
  );
};

export default FinanceGLByDimensionPage;
