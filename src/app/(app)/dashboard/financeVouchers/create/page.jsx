"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import React, { useRef, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { useDayBookTypesQuery } from "@/features/api/financeVouchersMastersApi";
import { useLazySearchAccountsQuery } from "@/features/api/financeAccountApi";
import { useCostCentresQuery, useAnalysisCodesQuery, useCashAllocationCodesQuery, useDimensionTypesQuery, useDimensionValuesQuery, useVatMastersQuery } from "@/features/api/financeSimpleMastersApi";
import { useCreateVoucherMutation } from "@/features/api/financeVoucherApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import VoucherLinesGrid, { emptyLine } from "../components/VoucherLinesGrid";
import { useT } from "@/lib/i18n/useT";

// These three dimensions have their own dedicated fields/UI (legacy REMS parity) — any other
// Finance-native DimensionType is "extra" and gets the generic single-value "Other" tab instead.
const LEGACY_DIMENSION_CODES = ["COST_CENTRE", "ANALYSIS_CODE", "CASH_ALLOCATION"];

const VoucherCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const secondaryFormRef = useRef(null);
  const [lines, setLines] = useState([emptyLine()]);
  const [selectedDayBookTypeId, setSelectedDayBookTypeId] = useState("");
  const [showMoreDetails, setShowMoreDetails] = useState(false);

  const { data: dayBookTypesResponse } = useDayBookTypesQuery();
  const [triggerSearchAccounts] = useLazySearchAccountsQuery();
  const { data: costCentresResponse } = useCostCentresQuery();
  const { data: vatMastersResponse } = useVatMastersQuery();
  const { data: analysisCodesResponse } = useAnalysisCodesQuery();
  const { data: cashAllocationCodesResponse } = useCashAllocationCodesQuery();
  const { data: dimensionTypesResponse } = useDimensionTypesQuery();
  const { data: dimensionValuesResponse } = useDimensionValuesQuery();
  const [createVoucher, { isLoading: isSaving }] = useCreateVoucherMutation();

  const noneOption = useMemo(() => ({ label: t("financeVouchersB.create.none"), value: "" }), [t]);

  const dayBookTypes = dayBookTypesResponse?.data ?? [];
  const dayBookTypeOptions = useMemo(
    () => dayBookTypes.map((d) => ({ label: `${d.code} - ${d.name} (${d.category})`, value: d.id })),
    [dayBookTypes]
  );
  // The chart of accounts can run into the thousands, so Party Account searches the server
  // as the user types instead of preloading every account (see VoucherLinesGrid for the same
  // pattern used on each line's Account column).
  const loadPartyAccountOptions = useCallback(
    async (term, page) => {
      const result = await triggerSearchAccounts({ search: term, page, pageSize: 20 }).unwrap();
      const items = result?.data?.items ?? [];
      const options = items.map((a) => ({ value: a.id, label: `${a.code} - ${a.name}` }));
      if (page === 1) options.unshift(noneOption);
      return { options, hasMore: Boolean(result?.data?.hasMore) };
    },
    [triggerSearchAccounts, noneOption]
  );
  const costCentreOptions = useMemo(
    () => (costCentresResponse?.data ?? []).map((c) => ({ label: `${c.code} - ${c.name}`, value: c.id })),
    [costCentresResponse]
  );
  const analysisCodeOptions = useMemo(
    () => (analysisCodesResponse?.data ?? []).map((a) => ({ label: `${a.code} - ${a.name}`, value: a.id })),
    [analysisCodesResponse]
  );
  const cashAllocationOptions = useMemo(
    () => (cashAllocationCodesResponse?.data ?? []).map((a) => ({ label: `${a.code} - ${a.name}`, value: a.id })),
    [cashAllocationCodesResponse]
  );
  // VAT codes usable on a tax line. Only codes with at least one VAT account configured are
  // offered — one with neither can't legally be tagged onto any line, so showing it would only
  // produce a save-time rejection.
  const vatOptions = useMemo(
    () => (vatMastersResponse?.data ?? [])
      .filter((v) => v.isActive && (v.inputVatAccountId || v.outputVatAccountId))
      .map((v) => ({ label: `${v.code} - ${v.name} (${v.rate}%)`, value: v.id })),
    [vatMastersResponse]
  );
  const vatRateById = useMemo(() => {
    const map = {};
    for (const v of vatMastersResponse?.data ?? []) map[v.id] = v.rate;
    return map;
  }, [vatMastersResponse]);

  const extraDimensionTypes = useMemo(
    () => (dimensionTypesResponse?.data ?? []).filter((d) => !d.isExternal && d.isActive && !LEGACY_DIMENSION_CODES.includes(d.code)),
    [dimensionTypesResponse]
  );
  const extraDimensionValueOptionsByType = useMemo(() => {
    const values = dimensionValuesResponse?.data ?? [];
    const map = {};
    for (const dt of extraDimensionTypes) {
      map[dt.id] = values.filter((v) => v.dimensionTypeId === dt.id && v.isActive).map((v) => ({ label: `${v.code} - ${v.name}`, value: v.id }));
    }
    return map;
  }, [extraDimensionTypes, dimensionValuesResponse]);

  const selectedDayBookType = dayBookTypes.find((d) => d.id === selectedDayBookTypeId);
  const isCashBookCategory = selectedDayBookType?.category === "CashBank";

  // Only the fields every voucher actually needs are shown by default — Party Account/Pay To/
  // Bill details are real but occasional (legacy only surfaces them via its own Miscellaneous
  // panel for specific voucher types), so they live behind "More details" instead of always
  // costing vertical space. This is the main lever for the "too much scrolling" complaint.
  const primaryFields = [
    { name: "dayBookTypeId", label: t("financeVouchersB.create.dayBookType"), type: "select", required: true, gridCols: 1, options: dayBookTypeOptions },
    { name: "voucherDate", label: t("financeVouchersB.create.voucherDate"), type: "date", required: true, gridCols: 1 },
    ...(isCashBookCategory
      ? [
          {
            name: "recFlag",
            label: t("financeVouchersB.create.paymentReceipt"),
            type: "select",
            required: true,
            gridCols: 1,
            options: [
              { label: t("financeVouchersB.create.payment"), value: "Payment" },
              { label: t("financeVouchersB.create.receipt"), value: "Receipt" },
            ],
          },
        ]
      : []),
    { name: "narration", label: t("financeVouchersB.create.narration"), type: "text", required: true, gridCols: 4 },
  ];

  const secondaryFields = [
    { name: "partyAccountId", label: t("financeVouchersB.create.partyAccount"), type: "asyncSelect", gridCols: 2, loadOptions: loadPartyAccountOptions, defaultOptions: [noneOption] },
    { name: "payToText", label: t("financeVouchersB.create.payTo"), type: "text", gridCols: 2 },
    { name: "billNo", label: t("financeVouchersB.create.billNo"), type: "text", gridCols: 1 },
    { name: "billDate", label: t("financeVouchersB.create.billDate"), type: "date", gridCols: 1 },
    { name: "billAmount", label: t("financeVouchersB.create.billAmount"), type: "float", gridCols: 1, min: 0 },
  ];

  // Party/Pay To/Bill live in a second, independently-mounted FormMaster (see the collapsible
  // panel below) so they only exist in the DOM — and only cost a render — while "More details"
  // is open. handleSave merges both forms' values; since none of these fields are required,
  // there's nothing to validate on the secondary form.
  const formFields = primaryFields;

  const handleFormChange = (values) => {
    if (values.dayBookTypeId && values.dayBookTypeId !== selectedDayBookTypeId) {
      setSelectedDayBookTypeId(values.dayBookTypeId);
      formRef.current?.setValue("recFlag", "");
    }
  };

  const handleSave = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = { ...formRef.current.getValues(), ...(showMoreDetails ? secondaryFormRef.current?.getValues() : {}) };

    const validLines = lines.filter((l) => l.accountId && Number(l.amount) > 0);
    if (validLines.length === 0) {
      return handleApiError(t("financeVouchersB.create.messages.noLines"));
    }

    const payload = {
      dayBookTypeId: v.dayBookTypeId,
      voucherDate: v.voucherDate,
      recFlag: isCashBookCategory ? v.recFlag : null,
      narration: v.narration,
      partyAccountId: v.partyAccountId || null,
      payToText: v.payToText || null,
      billNo: v.billNo || null,
      billDate: v.billDate || null,
      billAmount: v.billAmount ? Number(v.billAmount) : null,
      lines: validLines.map((l) => ({
        accountId: l.accountId,
        drCr: l.drCr,
        amount: Number(l.amount),
        narration: l.narration || null,
        costCentreId: l.costCentreSplits.length === 0 ? (l.costCentreId || null) : null,
        analysisCodeId: l.analysisCodeSplits.length === 0 ? (l.analysisCodeId || null) : null,
        costCentreSplits: l.costCentreSplits.length === 0 ? null : l.costCentreSplits
          .filter((s) => s.costCentreId && Number(s.amount) > 0)
          .map((s) => ({ costCentreId: s.costCentreId, amount: Number(s.amount) })),
        analysisCodeSplits: l.analysisCodeSplits.length === 0 ? null : l.analysisCodeSplits
          .filter((s) => s.analysisCodeId && Number(s.amount) > 0)
          .map((s) => ({ analysisCodeId: s.analysisCodeId, amount: Number(s.amount) })),
        cashAllocationSplits: l.cashAllocationSplits.length === 0 ? null : l.cashAllocationSplits
          .filter((s) => s.cashAllocationCodeId && Number(s.amount) > 0)
          .map((s) => ({ cashAllocationCodeId: s.cashAllocationCodeId, amount: Number(s.amount) })),
        cheques: l.cheques.length === 0 ? null : l.cheques
          .filter((c) => c.instrumentNumber && Number(c.amount) > 0)
          .map((c) => ({
            instrumentType: c.instrumentType || "Cheque",
            instrumentNumber: c.instrumentNumber,
            instrumentDate: c.instrumentDate,
            drawnOnBank: c.drawnOnBank || null,
            amount: Number(c.amount),
          })),
        dimensions: (l.dimensions || []).length === 0 ? null : l.dimensions
          .filter((d) => d.dimensionTypeId && d.valueId)
          .map((d) => ({ dimensionTypeId: d.dimensionTypeId, valueId: d.valueId })),
        vatMasterId: l.vatMasterId || null,
        taxBaseAmount: l.vatMasterId && l.taxBaseAmount !== "" ? Number(l.taxBaseAmount) : null,
      })),
    };

    try {
      const result = await createVoucher(payload);
      if (result?.error) return handleApiError(result.error?.data?.message || result.error);
      handleApiSuccess(t("financeVouchersB.create.messages.created"));
      router.push(`/dashboard/financeVouchers/${result.data.data.id}`);
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <div className="bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      {/* Toolbar — title + primary actions live together at the top, not buried after several
          scrolled-past sections. This is the standard placement in GL entry screens (NetSuite,
          SAP FI, Oracle Financials): Save/Cancel are always the first thing in view. */}
      <div className="flex items-center justify-between gap-3 flex-wrap px-4 md:px-6 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/dashboard/financeVouchers" className="text-gray-400 hover:text-gray-600 shrink-0">
            <GoArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </Link>
          <h1 className="text-base font-semibold text-gray-800 truncate">{t("financeVouchersB.create.title")}</h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push("/dashboard/financeVouchers")}>{t("common.cancel")}</Button>
          <Button type="button" variant="danger" size="sm" onClick={handleSave} disabled={isSaving}>{t("financeVouchersB.create.saveVoucher")}</Button>
        </div>
      </div>

      <div className="p-4 md:p-6 max-w-6xl">
        <div className="rounded-md border border-gray-200 bg-white">
          {/* Header fields */}
          <div className="px-4 pt-3">
            <FormMaster ref={formRef} fields={formFields} onChange={handleFormChange} title="" />
          </div>

          <div className="border-t border-gray-200 mt-1" />

          {/* More details — styled as its own collapsible panel (matching the "Lines" section's
              uppercase-label treatment) instead of a bare hyperlink, so it reads as a proper
              part of the form rather than an afterthought. */}
          <div className="px-4 py-2.5">
            <button
              type="button"
              onClick={() => setShowMoreDetails((v) => !v)}
              className="flex items-center justify-between w-full text-start group"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {t("financeVouchersB.create.additionalDetails")}
                <span className="ms-1.5 normal-case font-normal text-gray-400">({t("financeVouchersB.create.additionalDetailsHint")})</span>
              </span>
              {showMoreDetails ? (
                <FiChevronUp className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600" />
              ) : (
                <FiChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600" />
              )}
            </button>

            {showMoreDetails && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <FormMaster ref={secondaryFormRef} fields={secondaryFields} title="" />
              </div>
            )}
          </div>

          <div className="border-t border-gray-200" />

          {/* Lines */}
          <div className="px-4 py-3">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{t("financeVouchersB.create.lines")}</span>
              <span className="text-xs text-gray-400">
                {isCashBookCategory
                  ? t("financeVouchersB.create.hintCashBank")
                  : t("financeVouchersB.create.hintBalanced")}
              </span>
            </div>
            <VoucherLinesGrid
              lines={lines}
              onChange={setLines}
              costCentreOptions={costCentreOptions}
              analysisCodeOptions={analysisCodeOptions}
              cashAllocationOptions={cashAllocationOptions}
              extraDimensionTypes={extraDimensionTypes}
              extraDimensionValueOptionsByType={extraDimensionValueOptionsByType}
              vatOptions={vatOptions}
              vatRateById={vatRateById}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoucherCreatePage;
