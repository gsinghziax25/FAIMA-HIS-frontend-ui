"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { useParams, useRouter } from "next/navigation";
import { useLazySearchAccountsQuery } from "@/features/api/financeAccountApi";
import { useCostCentresQuery, useAnalysisCodesQuery, useCashAllocationCodesQuery, useDimensionTypesQuery, useDimensionValuesQuery, useVatMastersQuery } from "@/features/api/financeSimpleMastersApi";
import { useVoucherByIdQuery, useUpdateVoucherMutation } from "@/features/api/financeVoucherApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import VoucherLinesGrid, { emptyLine } from "../../components/VoucherLinesGrid";

// These three dimensions have their own dedicated fields/UI (legacy REMS parity) — any other
// Finance-native DimensionType is "extra" and gets the generic single-value "Other" tab instead.
const LEGACY_DIMENSION_CODES = ["COST_CENTRE", "ANALYSIS_CODE", "CASH_ALLOCATION"];

const toDateInput = (iso) => (iso ? String(iso).slice(0, 10) : "");

// Maps a VoucherLineDto (server shape: resolved *Code/*Name pairs) back into the plain
// working shape VoucherLinesGrid edits (see create/page.jsx's emptyLine) — the inverse of
// the payload-building step in handleSave below.
const mapVoucherLine = (l) => ({
  id: l.id,
  accountId: l.accountId,
  accountLabel: `${l.accountCode} - ${l.accountName}`,
  drCr: l.drCr,
  amount: String(l.amount),
  narration: l.narration || "",
  costCentreId: l.costCentreId || "",
  analysisCodeId: l.analysisCodeId || "",
  costCentreSplits: (l.costCentreSplits || []).map((s) => ({ costCentreId: s.costCentreId, amount: String(s.amount) })),
  analysisCodeSplits: (l.analysisCodeSplits || []).map((s) => ({ analysisCodeId: s.analysisCodeId, amount: String(s.amount) })),
  cashAllocationSplits: (l.cashAllocationSplits || []).map((s) => ({ cashAllocationCodeId: s.cashAllocationCodeId, amount: String(s.amount) })),
  cheques: (l.cheques || []).map((c) => ({
    instrumentType: c.instrumentType || "Cheque",
    instrumentNumber: c.instrumentNumber,
    instrumentDate: toDateInput(c.instrumentDate),
    drawnOnBank: c.drawnOnBank || "",
    amount: String(c.amount),
  })),
  // l.dimensions (VoucherLineDto) includes the mirrored legacy Cost Centre/Analysis Code/Cash
  // Allocation assignments too — those are edited via their own dedicated fields above, so only
  // the "extra" dimension types belong in this array.
  dimensions: (l.dimensions || [])
    .filter((d) => !LEGACY_DIMENSION_CODES.includes(d.dimensionTypeCode))
    .map((d) => ({ dimensionTypeId: d.dimensionTypeId, valueId: d.valueId })),
  vatMasterId: l.vatMasterId || "",
  taxBaseAmount: l.taxBaseAmount === null || l.taxBaseAmount === undefined ? "" : String(l.taxBaseAmount),
});

const VoucherEditPage = () => {
  const t = useT("finance");
  const NONE_OPTION = useMemo(() => ({ label: t("financeVouchersA.edit.none"), value: "" }), [t]);
  const router = useRouter();
  const { id } = useParams();
  const formRef = useRef(null);
  const secondaryFormRef = useRef(null);
  const [lines, setLines] = useState(null);
  const [showMoreDetails, setShowMoreDetails] = useState(false);

  const { data: voucherResponse, isLoading: isLoadingVoucher } = useVoucherByIdQuery(id, { skip: !id });
  const voucher = voucherResponse?.data;

  const [triggerSearchAccounts] = useLazySearchAccountsQuery();
  const { data: costCentresResponse } = useCostCentresQuery();
  const { data: vatMastersResponse } = useVatMastersQuery();
  const { data: analysisCodesResponse } = useAnalysisCodesQuery();
  const { data: cashAllocationCodesResponse } = useCashAllocationCodesQuery();
  const { data: dimensionTypesResponse } = useDimensionTypesQuery();
  const { data: dimensionValuesResponse } = useDimensionValuesQuery();
  const [updateVoucher, { isLoading: isSaving }] = useUpdateVoucherMutation();

  // Only Draft/Returned vouchers can be edited — bounce back to the read-only detail page
  // for anything else (e.g. someone navigates here directly via a stale link).
  useEffect(() => {
    if (voucher && voucher.status !== "Draft" && voucher.status !== "Returned") {
      router.replace(`/dashboard/financeVouchers/${id}`);
    }
  }, [voucher, id, router]);

  // Seed the lines grid + "More details" visibility once, the first time the voucher loads.
  useEffect(() => {
    if (voucher && lines === null) {
      setLines(voucher.lines.length > 0 ? voucher.lines.map(mapVoucherLine) : [emptyLine()]);
      setShowMoreDetails(Boolean(voucher.partyAccountId || voucher.payToText || voucher.billNo));
    }
  }, [voucher, lines]);

  const loadPartyAccountOptions = useCallback(
    async (term, page) => {
      const result = await triggerSearchAccounts({ search: term, page, pageSize: 20 }).unwrap();
      const items = result?.data?.items ?? [];
      const options = items.map((a) => ({ value: a.id, label: `${a.code} - ${a.name}` }));
      if (page === 1) options.unshift(NONE_OPTION);
      return { options, hasMore: Boolean(result?.data?.hasMore) };
    },
    [triggerSearchAccounts, NONE_OPTION]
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

  const isCashBookCategory = voucher?.dayBookCategory === "CashBank";

  // Day-Book Type can't change on edit (Control Number/Accounting Period were resolved from
  // it at creation), so it's shown read-only rather than as an editable select.
  const primaryFields = voucher
    ? [
        { name: "dayBookTypeDisplay", label: t("financeVouchersA.edit.form.dayBookType"), type: "readonly", gridCols: 1 },
        { name: "voucherDate", label: t("financeVouchersA.edit.form.voucherDate"), type: "date", required: true, gridCols: 1 },
        ...(isCashBookCategory
          ? [
              {
                name: "recFlag",
                label: t("financeVouchersA.edit.form.paymentReceipt"),
                type: "select",
                required: true,
                gridCols: 1,
                options: [
                  { label: t("financeVouchersA.recFlag.payment"), value: "Payment" },
                  { label: t("financeVouchersA.recFlag.receipt"), value: "Receipt" },
                ],
              },
            ]
          : []),
        { name: "narration", label: t("financeVouchersA.edit.form.narration"), type: "text", required: true, gridCols: 4 },
      ]
    : [];

  const secondaryFields = [
    { name: "partyAccountId", label: t("financeVouchersA.edit.form.partyAccount"), type: "asyncSelect", gridCols: 2, loadOptions: loadPartyAccountOptions, defaultOptions: [NONE_OPTION] },
    { name: "payToText", label: t("financeVouchersA.edit.form.payTo"), type: "text", gridCols: 2 },
    { name: "billNo", label: t("financeVouchersA.edit.form.billNo"), type: "text", gridCols: 1 },
    { name: "billDate", label: t("financeVouchersA.edit.form.billDate"), type: "date", gridCols: 1 },
    { name: "billAmount", label: t("financeVouchersA.edit.form.billAmount"), type: "float", gridCols: 1, min: 0 },
  ];

  const primaryInitialValues = voucher
    ? {
        dayBookTypeDisplay: `${voucher.dayBookTypeCode} - ${voucher.dayBookTypeName}`,
        voucherDate: toDateInput(voucher.voucherDate),
        recFlag: voucher.recFlag || "",
        narration: voucher.narration || "",
      }
    : {};

  const secondaryInitialValues = voucher
    ? {
        partyAccountId: voucher.partyAccountId || "",
        payToText: voucher.payToText || "",
        billNo: voucher.billNo || "",
        billDate: toDateInput(voucher.billDate),
        billAmount: voucher.billAmount ?? "",
      }
    : {};

  const handleSave = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = { ...formRef.current.getValues(), ...(showMoreDetails ? secondaryFormRef.current?.getValues() : {}) };

    const validLines = (lines ?? []).filter((l) => l.accountId && Number(l.amount) > 0);
    if (validLines.length === 0) {
      return handleApiError(t("financeVouchersA.edit.messages.addLine"));
    }

    const payload = {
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
      const result = await updateVoucher({ id, ...payload });
      if (result?.error) return handleApiError(result.error?.data?.message || result.error);
      handleApiSuccess(t("financeVouchersA.edit.messages.updated"));
      router.push(`/dashboard/financeVouchers/${id}`);
    } catch (error) {
      handleApiError(error);
    }
  };

  if (isLoadingVoucher || !voucher || lines === null) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64"><p>{t("common.loading")}</p></div>
      </div>
    );
  }

  return (
    <div className="bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex items-center justify-between gap-3 flex-wrap px-4 md:px-6 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={`/dashboard/financeVouchers/${id}`} className="text-gray-400 hover:text-gray-600 shrink-0" title={t("common.back")} aria-label={t("common.back")}>
            <GoArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </Link>
          <h1 className="text-base font-semibold text-gray-800 truncate">
            {t("financeVouchersA.edit.title")} — <bdi>{voucher.voucherNumber || voucher.controlNumber}</bdi>
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(`/dashboard/financeVouchers/${id}`)}>{t("common.cancel")}</Button>
          <Button type="button" variant="danger" size="sm" onClick={handleSave} disabled={isSaving}>{t("financeVouchersA.edit.saveChanges")}</Button>
        </div>
      </div>

      <div className="p-4 md:p-6 max-w-6xl">
        <div className="rounded-md border border-gray-200 bg-white">
          <div className="px-4 pt-3">
            <FormMaster ref={formRef} fields={primaryFields} initialValues={primaryInitialValues} title="" />
          </div>

          <div className="border-t border-gray-200 mt-1" />

          <div className="px-4 py-2.5">
            <button
              type="button"
              onClick={() => setShowMoreDetails((v) => !v)}
              className="flex items-center justify-between w-full text-start group"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {t("financeVouchersA.edit.additionalDetails")}
                <span className="ms-1.5 normal-case font-normal text-gray-400">{t("financeVouchersA.edit.additionalHint")}</span>
              </span>
              {showMoreDetails ? (
                <FiChevronUp className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600" />
              ) : (
                <FiChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600" />
              )}
            </button>

            {showMoreDetails && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <FormMaster ref={secondaryFormRef} fields={secondaryFields} initialValues={secondaryInitialValues} title="" />
              </div>
            )}
          </div>

          <div className="border-t border-gray-200" />

          <div className="px-4 py-3">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{t("financeVouchersA.edit.lines")}</span>
              <span className="text-xs text-gray-400">
                {isCashBookCategory
                  ? t("financeVouchersA.edit.cashBankHint")
                  : t("financeVouchersA.edit.balanceHint")}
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

export default VoucherEditPage;
