"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import React, { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useAccountingPeriodsQuery } from "@/features/api/financeVouchersMastersApi";
import { useLazySearchAccountsQuery } from "@/features/api/financeAccountApi";
import { useCreateTargetMutation } from "@/features/api/financeTargetApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const MONTH_KEYS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Same even-spread-with-December-remainder default as Budget, applied independently to both
// the amount and quantity columns.
const evenSpread = (total) => {
  const value = Number(total) || 0;
  const monthly = Math.trunc((value / 12) * 100) / 100;
  const months = Array.from({ length: 11 }, () => monthly);
  const december = Math.round((value - monthly * 11) * 100) / 100;
  return [...months, december];
};

const TargetCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const [monthAmounts, setMonthAmounts] = useState(() => evenSpread(0));
  const [monthQuantities, setMonthQuantities] = useState(() => evenSpread(0));
  const [monthsTouched, setMonthsTouched] = useState(false);

  const { data: periodsResponse } = useAccountingPeriodsQuery();
  const [triggerSearchAccounts] = useLazySearchAccountsQuery();
  const [createTarget, { isLoading: isSaving }] = useCreateTargetMutation();

  const periodOptions = useMemo(
    () => (periodsResponse?.data ?? []).map((p) => ({ label: `${p.code} - ${p.name}`, value: p.id })),
    [periodsResponse]
  );

  const loadAccountOptions = useCallback(
    async (term, page) => {
      const result = await triggerSearchAccounts({ search: term, page, pageSize: 20 }).unwrap();
      const items = result?.data?.items ?? [];
      return {
        options: items.map((a) => ({ value: a.id, label: `${a.code} - ${a.name}` })),
        hasMore: Boolean(result?.data?.hasMore),
      };
    },
    [triggerSearchAccounts]
  );

  const fields = [
    { name: "accountId", label: t("financeTargets.create.fields.account"), type: "asyncSelect", required: true, gridCols: 2, loadOptions: loadAccountOptions },
    { name: "accountingPeriodId", label: t("financeTargets.create.fields.accountingPeriod"), type: "select", required: true, gridCols: 2, options: periodOptions },
    { name: "annualAmount", label: t("financeTargets.create.fields.annualAmount"), type: "float", required: true, gridCols: 2, min: 0.01 },
    { name: "annualQuantity", label: t("financeTargets.create.fields.annualQuantity"), type: "float", required: true, gridCols: 2, min: 0 },
  ];

  const handleFormChange = (values) => {
    if (!monthsTouched) {
      setMonthAmounts(evenSpread(values.annualAmount));
      setMonthQuantities(evenSpread(values.annualQuantity));
    }
  };

  const handleMonthAmountChange = (index, value) => {
    setMonthsTouched(true);
    setMonthAmounts((prev) => prev.map((m, i) => (i === index ? value : m)));
  };
  const handleMonthQuantityChange = (index, value) => {
    setMonthsTouched(true);
    setMonthQuantities((prev) => prev.map((m, i) => (i === index ? value : m)));
  };

  const handleResetSpread = () => {
    setMonthsTouched(false);
    const v = formRef.current?.getValues();
    setMonthAmounts(evenSpread(v?.annualAmount));
    setMonthQuantities(evenSpread(v?.annualQuantity));
  };

  const amountTotal = useMemo(() => monthAmounts.reduce((sum, m) => sum + (Number(m) || 0), 0), [monthAmounts]);
  const quantityTotal = useMemo(() => monthQuantities.reduce((sum, m) => sum + (Number(m) || 0), 0), [monthQuantities]);

  const handleSave = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = formRef.current.getValues();

    const annualAmount = Number(v.annualAmount);
    const annualQuantity = Number(v.annualQuantity);
    const roundedAmountTotal = Math.round(amountTotal * 100) / 100;
    const roundedQuantityTotal = Math.round(quantityTotal * 100) / 100;

    if (Math.round(annualAmount * 100) / 100 !== roundedAmountTotal) {
      return handleApiError(t("financeTargets.create.errors.amountMismatch", { breakdown: formatAmount(roundedAmountTotal), annual: formatAmount(annualAmount) }));
    }
    if (Math.round(annualQuantity * 100) / 100 !== roundedQuantityTotal) {
      return handleApiError(t("financeTargets.create.errors.quantityMismatch", { breakdown: formatAmount(roundedQuantityTotal), annual: formatAmount(annualQuantity) }));
    }

    const payload = {
      accountId: v.accountId,
      accountingPeriodId: v.accountingPeriodId,
      annualAmount,
      annualQuantity,
      months: monthAmounts.map((amount, i) => ({
        monthNumber: i + 1,
        amount: Number(amount) || 0,
        quantity: Number(monthQuantities[i]) || 0,
      })),
    };

    try {
      const result = await createTarget(payload);
      if (result?.error) return handleApiError(result.error?.data?.message || result.error);
      handleApiSuccess(t("financeTargets.create.messages.created"));
      router.push(`/dashboard/financeTargets/${result.data.data.id}`);
    } catch (error) {
      handleApiError(error);
    }
  };

  const currentValues = formRef.current?.getValues() || {};
  const amountBalanced = Math.round(amountTotal * 100) === Math.round((Number(currentValues.annualAmount) || 0) * 100);
  const quantityBalanced = Math.round(quantityTotal * 100) === Math.round((Number(currentValues.annualQuantity) || 0) * 100);

  return (
    <div className="bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex items-center justify-between gap-3 flex-wrap px-4 md:px-6 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/dashboard/financeTargets" className="text-gray-400 hover:text-gray-600 shrink-0">
            <GoArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </Link>
          <h1 className="text-base font-semibold text-gray-800 truncate">{t("financeTargets.create.title")}</h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push("/dashboard/financeTargets")}>{t("common.cancel")}</Button>
          <Button type="button" variant="danger" size="sm" onClick={handleSave} disabled={isSaving}>{t("financeTargets.create.save")}</Button>
        </div>
      </div>

      <div className="p-4 md:p-6 max-w-4xl">
        <div className="rounded-md border border-gray-200 bg-white">
          <div className="px-4 pt-3">
            <FormMaster ref={formRef} fields={fields} onChange={handleFormChange} title="" />
          </div>

          <div className="border-t border-gray-200 mt-1" />

          <div className="px-4 py-3">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{t("financeTargets.create.monthlyBreakdown")}</span>
              <button type="button" onClick={handleResetSpread} className="text-xs font-medium text-primary hover:underline">
                {t("financeTargets.create.resetSpread")}
              </button>
            </div>

            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-start text-xs uppercase tracking-wide text-gray-500">
                  <th className="py-2 pe-2">{t("financeTargets.create.month")}</th>
                  <th className="py-2 px-2 text-end">{t("financeTargets.create.amount")}</th>
                  <th className="py-2 ps-2 text-end">{t("financeTargets.create.quantity")}</th>
                </tr>
              </thead>
              <tbody>
                {MONTH_KEYS.map((key, i) => (
                  <tr key={key} className="border-t border-gray-100">
                    <td className="py-1.5 pe-2 text-gray-600">{t(`financeTargets.months.long.${key}`)}</td>
                    <td className="py-1.5 px-2 text-end">
                      <input
                        type="number"
                        step="any"
                        value={monthAmounts[i]}
                        onChange={(e) => handleMonthAmountChange(i, e.target.value)}
                        className="w-28 text-end text-sm outline-none tabular-nums border border-gray-200 rounded px-1.5 py-1"
                      />
                    </td>
                    <td className="py-1.5 ps-2 text-end">
                      <input
                        type="number"
                        step="any"
                        value={monthQuantities[i]}
                        onChange={(e) => handleMonthQuantityChange(i, e.target.value)}
                        className="w-28 text-end text-sm outline-none tabular-nums border border-gray-200 rounded px-1.5 py-1"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-end gap-4 mt-3 text-sm">
              <span className="text-gray-500">
                {t("financeTargets.create.amountTotal")} <b className="text-gray-800 tabular-nums"><bdi>{formatAmount(amountTotal)}</bdi></b>
                <span className={`ms-1 font-medium ${amountBalanced ? "text-emerald-600" : "text-amber-600"}`}>
                  {amountBalanced ? "✓" : t("financeTargets.create.notAnnual")}
                </span>
              </span>
              <span className="text-gray-500">
                {t("financeTargets.create.quantityTotal")} <b className="text-gray-800 tabular-nums"><bdi>{formatAmount(quantityTotal)}</bdi></b>
                <span className={`ms-1 font-medium ${quantityBalanced ? "text-emerald-600" : "text-amber-600"}`}>
                  {quantityBalanced ? "✓" : t("financeTargets.create.notAnnual")}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TargetCreatePage;
