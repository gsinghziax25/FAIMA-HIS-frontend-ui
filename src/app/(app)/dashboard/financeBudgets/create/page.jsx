"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import React, { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useAccountingPeriodsQuery } from "@/features/api/financeVouchersMastersApi";
import { useLazySearchAccountsQuery } from "@/features/api/financeAccountApi";
import { useCreateBudgetMutation } from "@/features/api/financeBudgetApi";
import { useDimensionTypesQuery, useDimensionValuesQuery } from "@/features/api/financeSimpleMastersApi";
import { useLocationsQuery } from "@/features/api/locationApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { FiPlus, FiTrash2, FiChevronDown, FiChevronUp } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";

// Month keys into financeBudgets.months.full.* (display only; the API gets monthNumber 1-12).
const MONTH_KEYS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// Dimensions that don't make sense as a Budget planning axis: Cash Allocation is a cheque/instrument
// concept, Patient/Doctor are per-transaction context only available at posting time (see the
// Dimension framework plan) — a Budget is planned ahead of any transaction existing.
const EXCLUDED_DIMENSION_CODES = ["CASH_ALLOCATION", "PATIENT", "DOCTOR"];
let allocationRowSeq = 0;
const newAllocationRow = () => ({
  key: `alloc-${++allocationRowSeq}`,
  dimensionTypeId: "",
  valueId: "",
  externalValueId: "",
  externalValueName: "",
  amount: "",
  months: evenSpread(0),
  monthsTouched: false,
  expanded: false,
});

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Even spread across all 12 months with the truncation remainder landing in December —
// matches legacy's default spread exactly (and the backend's own default when no explicit
// breakdown is supplied), computed client-side too so the grid always shows what will be sent.
const evenSpread = (annual) => {
  const total = Number(annual) || 0;
  const monthly = Math.trunc((total / 12) * 100) / 100;
  const months = Array.from({ length: 11 }, () => monthly);
  const december = Math.round((total - monthly * 11) * 100) / 100;
  return [...months, december];
};

const BudgetCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const [months, setMonths] = useState(() => evenSpread(0));
  const [monthsTouched, setMonthsTouched] = useState(false);

  const { data: periodsResponse } = useAccountingPeriodsQuery();
  const [triggerSearchAccounts] = useLazySearchAccountsQuery();
  const [createBudget, { isLoading: isSaving }] = useCreateBudgetMutation();

  const { data: dimensionTypesResponse } = useDimensionTypesQuery();
  const { data: dimensionValuesResponse } = useDimensionValuesQuery();
  const { data: locationsResponse } = useLocationsQuery();
  const [allocations, setAllocations] = useState([]);

  const periodOptions = useMemo(
    () => (periodsResponse?.data ?? []).map((p) => ({ label: `${p.code} - ${p.name}`, value: p.id })),
    [periodsResponse]
  );

  const dimensionTypeOptions = useMemo(
    () =>
      (dimensionTypesResponse?.data ?? [])
        .filter((d) => d.isActive && !EXCLUDED_DIMENSION_CODES.includes(d.code) && (!d.isExternal || d.code === "BRANCH"))
        .map((d) => ({ label: d.name, value: d.id, isExternal: d.isExternal, code: d.code })),
    [dimensionTypesResponse]
  );
  const dimensionTypeById = useMemo(() => {
    const map = {};
    for (const dt of dimensionTypeOptions) map[dt.value] = dt;
    return map;
  }, [dimensionTypeOptions]);

  const valueOptionsByType = useMemo(() => {
    const values = dimensionValuesResponse?.data ?? [];
    const map = {};
    for (const dt of dimensionTypeOptions) {
      if (dt.isExternal) continue;
      map[dt.value] = values.filter((v) => v.dimensionTypeId === dt.value && v.isActive).map((v) => ({ label: `${v.code} - ${v.name}`, value: v.id }));
    }
    return map;
  }, [dimensionTypeOptions, dimensionValuesResponse]);

  const branchOptions = useMemo(
    () => (locationsResponse?.data ?? []).filter((l) => l.isActive).map((l) => ({ label: l.locationName, value: l.id })),
    [locationsResponse]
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
    { name: "accountId", label: t("financeBudgets.create.form.account"), type: "asyncSelect", required: true, gridCols: 2, loadOptions: loadAccountOptions },
    { name: "accountingPeriodId", label: t("financeBudgets.create.form.accountingPeriod"), type: "select", required: true, gridCols: 2, options: periodOptions },
    { name: "annualAmount", label: t("financeBudgets.create.form.annualAmount"), type: "float", required: true, gridCols: 2, min: 0.01 },
  ];

  const handleFormChange = (values) => {
    if (!monthsTouched) setMonths(evenSpread(values.annualAmount));
  };

  const handleMonthChange = (index, value) => {
    setMonthsTouched(true);
    setMonths((prev) => prev.map((m, i) => (i === index ? value : m)));
  };

  const handleResetSpread = () => {
    setMonthsTouched(false);
    setMonths(evenSpread(formRef.current?.getValues()?.annualAmount));
  };

  const monthsTotal = useMemo(() => months.reduce((sum, m) => sum + (Number(m) || 0), 0), [months]);

  const handleAddAllocationRow = () => setAllocations((prev) => [...prev, newAllocationRow()]);
  const handleRemoveAllocationRow = (key) => setAllocations((prev) => prev.filter((r) => r.key !== key));
  const handleAllocationDimensionChange = (key, dimensionTypeId) =>
    setAllocations((prev) =>
      prev.map((r) => (r.key === key ? { ...r, dimensionTypeId, valueId: "", externalValueId: "", externalValueName: "" } : r))
    );
  const handleAllocationValueChange = (key, valueId) =>
    setAllocations((prev) => prev.map((r) => (r.key === key ? { ...r, valueId } : r)));
  const handleAllocationBranchChange = (key, locationId) =>
    setAllocations((prev) =>
      prev.map((r) => {
        if (r.key !== key) return r;
        const location = branchOptions.find((b) => b.value === locationId);
        return { ...r, externalValueId: locationId, externalValueName: location?.label ?? "" };
      })
    );
  const handleAllocationAmountChange = (key, amount) =>
    setAllocations((prev) =>
      prev.map((r) => (r.key === key ? { ...r, amount, months: r.monthsTouched ? r.months : evenSpread(amount) } : r))
    );
  const handleAllocationMonthChange = (key, monthIndex, value) =>
    setAllocations((prev) =>
      prev.map((r) => (r.key === key ? { ...r, monthsTouched: true, months: r.months.map((m, i) => (i === monthIndex ? value : m)) } : r))
    );
  const handleResetAllocationSpread = (key) =>
    setAllocations((prev) => prev.map((r) => (r.key === key ? { ...r, monthsTouched: false, months: evenSpread(r.amount) } : r)));
  const handleToggleAllocationExpand = (key) =>
    setAllocations((prev) => prev.map((r) => (r.key === key ? { ...r, expanded: !r.expanded } : r)));

  const allocationsTotal = useMemo(() => allocations.reduce((sum, r) => sum + (Number(r.amount) || 0), 0), [allocations]);
  const allocationRowMonthsTotal = (row) => row.months.reduce((sum, m) => sum + (Number(m) || 0), 0);
  const allocationRowMonthsBalanced = (row) => Math.round(allocationRowMonthsTotal(row) * 100) === Math.round((Number(row.amount) || 0) * 100);

  const handleSave = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = formRef.current.getValues();

    const annual = Number(v.annualAmount);
    const total = Math.round(monthsTotal * 100) / 100;
    if (Math.round(annual * 100) / 100 !== total) {
      return handleApiError(t("financeBudgets.create.messages.monthsMustSum", { total: formatAmount(total), annual: formatAmount(annual) }));
    }

    let allocationPayload;
    if (allocations.length > 0) {
      for (const row of allocations) {
        const dt = dimensionTypeById[row.dimensionTypeId];
        if (!dt) return handleApiError(t("financeBudgets.create.messages.selectDimensionType"));
        const hasValue = dt.isExternal ? Boolean(row.externalValueId) : Boolean(row.valueId);
        if (!hasValue) return handleApiError(t("financeBudgets.create.messages.selectValue", { dimension: dt.label }));
        if (!(Number(row.amount) > 0)) return handleApiError(t("financeBudgets.create.messages.enterAmount", { dimension: dt.label }));
        if (!allocationRowMonthsBalanced(row)) {
          return handleApiError(
            t("financeBudgets.create.messages.allocationMonthsMustSum", {
              dimension: dt.label,
              total: formatAmount(allocationRowMonthsTotal(row)),
              amount: formatAmount(row.amount),
            })
          );
        }
      }
      const allocTotal = Math.round(allocationsTotal * 100) / 100;
      if (Math.round(annual * 100) / 100 !== allocTotal) {
        return handleApiError(t("financeBudgets.create.messages.allocationMustSum", { total: formatAmount(allocTotal), annual: formatAmount(annual) }));
      }
      allocationPayload = allocations.map((row) => ({
        dimensionTypeId: row.dimensionTypeId,
        valueId: row.valueId || null,
        externalValueId: row.externalValueId || null,
        externalValueName: row.externalValueName || null,
        amount: Number(row.amount) || 0,
        months: row.months.map((amount, i) => ({ monthNumber: i + 1, amount: Number(amount) || 0 })),
      }));
    }

    const payload = {
      accountId: v.accountId,
      accountingPeriodId: v.accountingPeriodId,
      annualAmount: annual,
      months: months.map((amount, i) => ({ monthNumber: i + 1, amount: Number(amount) || 0 })),
      ...(allocationPayload ? { allocations: allocationPayload } : {}),
    };

    try {
      const result = await createBudget(payload);
      if (result?.error) return handleApiError(result.error?.data?.message || result.error);
      handleApiSuccess(t("financeBudgets.create.messages.created"));
      router.push(`/dashboard/financeBudgets/${result.data.data.id}`);
    } catch (error) {
      handleApiError(error);
    }
  };

  const balanced = Math.round(monthsTotal * 100) === Math.round((Number(formRef.current?.getValues()?.annualAmount) || 0) * 100);

  return (
    <div className="bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex items-center justify-between gap-3 flex-wrap px-4 md:px-6 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/dashboard/financeBudgets" className="text-gray-400 hover:text-gray-600 shrink-0">
            <GoArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </Link>
          <h1 className="text-base font-semibold text-gray-800 truncate">{t("financeBudgets.create.title")}</h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push("/dashboard/financeBudgets")}>{t("common.cancel")}</Button>
          <Button type="button" variant="danger" size="sm" onClick={handleSave} disabled={isSaving}>{t("financeBudgets.create.save")}</Button>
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
              <span className="text-xs font-semibold uppercase tracking-wide rtl:tracking-normal text-gray-500">{t("financeBudgets.create.monthlyBreakdown")}</span>
              <button type="button" onClick={handleResetSpread} className="text-xs font-medium text-primary hover:underline">
                {t("financeBudgets.create.resetSpread")}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {MONTH_KEYS.map((key, i) => (
                <div key={key} className="flex items-center justify-between gap-2 border border-gray-200 rounded-md px-3 py-2">
                  <span className="text-xs text-gray-500">{t(`financeBudgets.months.full.${key}`)}</span>
                  <input
                    type="number"
                    step="any"
                    value={months[i]}
                    onChange={(e) => handleMonthChange(i, e.target.value)}
                    className="w-24 text-end text-sm outline-none tabular-nums"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 mt-3 text-sm">
              <span className="text-gray-500">
                {t("financeBudgets.create.total")} <b className="text-gray-800 tabular-nums"><bdi>{formatAmount(monthsTotal)}</bdi></b>
              </span>
              <span className={`font-medium ${balanced ? "text-emerald-600" : "text-amber-600"}`}>
                {balanced ? t("financeBudgets.create.matchesAnnual") : t("financeBudgets.create.mustMatchAnnual")}
              </span>
            </div>
          </div>

          <div className="border-t border-gray-200 mt-1" />

          <div className="px-4 py-3">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide rtl:tracking-normal text-gray-500">{t("financeBudgets.create.allocationTitle")}</span>
                <p className="text-xs text-gray-400 mt-0.5">{t("financeBudgets.create.allocationHint")}</p>
              </div>
              <button type="button" onClick={handleAddAllocationRow} className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
                <FiPlus className="w-3.5 h-3.5" /> {t("financeBudgets.create.addRow")}
              </button>
            </div>

            {allocations.length > 0 && (
              <div className="space-y-2">
                {allocations.map((row) => {
                  const dt = dimensionTypeById[row.dimensionTypeId];
                  const rowBalanced = allocationRowMonthsBalanced(row);
                  return (
                    <div key={row.key} className="border border-gray-200 rounded-md px-3 py-2">
                      <div className="grid grid-cols-12 gap-2 items-center">
                        <select
                          value={row.dimensionTypeId}
                          onChange={(e) => handleAllocationDimensionChange(row.key, e.target.value)}
                          className="col-span-4 text-sm outline-none border border-gray-200 rounded px-2 py-1.5"
                        >
                          <option value="">{t("financeBudgets.create.selectDimension")}</option>
                          {dimensionTypeOptions.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>

                        {dt?.isExternal ? (
                          <select
                            value={row.externalValueId}
                            onChange={(e) => handleAllocationBranchChange(row.key, e.target.value)}
                            className="col-span-4 text-sm outline-none border border-gray-200 rounded px-2 py-1.5"
                            disabled={!dt}
                          >
                            <option value="">{t("financeBudgets.create.selectValue")}</option>
                            {branchOptions.map((o) => (
                              <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                          </select>
                        ) : (
                          <select
                            value={row.valueId}
                            onChange={(e) => handleAllocationValueChange(row.key, e.target.value)}
                            className="col-span-4 text-sm outline-none border border-gray-200 rounded px-2 py-1.5"
                            disabled={!dt}
                          >
                            <option value="">{t("financeBudgets.create.selectValue")}</option>
                            {(valueOptionsByType[row.dimensionTypeId] ?? []).map((o) => (
                              <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                          </select>
                        )}

                        <input
                          type="number"
                          step="any"
                          placeholder={t("financeBudgets.create.amount")}
                          value={row.amount}
                          onChange={(e) => handleAllocationAmountChange(row.key, e.target.value)}
                          className="col-span-2 text-end text-sm outline-none border border-gray-200 rounded px-2 py-1.5 tabular-nums"
                        />

                        <button
                          type="button"
                          onClick={() => handleToggleAllocationExpand(row.key)}
                          title={t("financeBudgets.create.monthlyBreakdownTitle")}
                          className={`col-span-1 flex items-center justify-center gap-1 text-xs rounded px-1 py-1.5 ${rowBalanced ? "text-gray-400 hover:text-gray-600" : "text-amber-600"}`}
                        >
                          {row.expanded ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
                        </button>

                        <button type="button" onClick={() => handleRemoveAllocationRow(row.key)} className="col-span-1 flex justify-center text-gray-400 hover:text-red-500">
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {row.expanded && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <div className="flex items-center justify-between gap-3 flex-wrap mb-1.5">
                            <span className="text-[11px] font-semibold uppercase tracking-wide rtl:tracking-normal text-gray-400">{t("financeBudgets.create.monthlyBreakdown")}</span>
                            <button type="button" onClick={() => handleResetAllocationSpread(row.key)} className="text-[11px] font-medium text-primary hover:underline">
                              {t("financeBudgets.create.resetSpread")}
                            </button>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {MONTH_KEYS.map((key, i) => (
                              <div key={key} className="flex items-center justify-between gap-2 border border-gray-200 rounded px-2 py-1.5">
                                <span className="text-[11px] text-gray-500">{t(`financeBudgets.months.full.${key}`)}</span>
                                <input
                                  type="number"
                                  step="any"
                                  value={row.months[i]}
                                  onChange={(e) => handleAllocationMonthChange(row.key, i, e.target.value)}
                                  className="w-20 text-end text-xs outline-none tabular-nums"
                                />
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center justify-end gap-2 mt-1.5 text-xs">
                            <span className="text-gray-500">
                              {t("financeBudgets.create.total")} <b className="text-gray-800 tabular-nums"><bdi>{formatAmount(allocationRowMonthsTotal(row))}</bdi></b>
                            </span>
                            <span className={`font-medium ${rowBalanced ? "text-emerald-600" : "text-amber-600"}`}>
                              {rowBalanced ? t("financeBudgets.create.matchesAllocated") : t("financeBudgets.create.mustMatchAllocated")}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex items-center justify-end gap-2 mt-1 text-sm">
                  <span className="text-gray-500">
                    {t("financeBudgets.create.total")} <b className="text-gray-800 tabular-nums"><bdi>{formatAmount(allocationsTotal)}</bdi></b>
                  </span>
                  <span className={`font-medium ${Math.round(allocationsTotal * 100) === Math.round((Number(formRef.current?.getValues()?.annualAmount) || 0) * 100) ? "text-emerald-600" : "text-amber-600"}`}>
                    {Math.round(allocationsTotal * 100) === Math.round((Number(formRef.current?.getValues()?.annualAmount) || 0) * 100) ? t("financeBudgets.create.matchesAnnual") : t("financeBudgets.create.mustMatchAnnual")}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetCreatePage;
