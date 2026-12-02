"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import { GoArrowLeft } from "react-icons/go";
import { FiChevronDown, FiChevronUp, FiPrinter, FiEdit2 } from "react-icons/fi";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useVoucherByIdQuery,
  useSubmitVoucherMutation,
  useApproveVoucherMutation,
  useReturnVoucherMutation,
  usePostVoucherMutation,
  useCancelVoucherMutation,
  useClearChequeMutation,
} from "@/features/api/financeVoucherApi";
import { useDimensionValuesQuery } from "@/features/api/financeSimpleMastersApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";
import { StatusBadge } from "../constants";
import VoucherAttachmentsPanel from "../components/VoucherAttachmentsPanel";

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// `t` = useT("finance")
const promptReason = async (title, t) => {
  const result = await Swal.fire({
    title,
    input: "textarea",
    inputPlaceholder: t("financeVouchersA.detail.prompts.reasonPlaceholder"),
    showCancelButton: true,
    confirmButtonText: t("common.confirm"),
    cancelButtonText: t("common.cancel"),
    inputValidator: (value) => (!value?.trim() ? t("financeVouchersA.detail.prompts.reasonRequired") : undefined),
  });
  return result.isConfirmed ? result.value.trim() : null;
};

const promptClearCheque = async (t) => {
  const today = new Date().toISOString().slice(0, 10);
  const result = await Swal.fire({
    title: t("financeVouchersA.detail.prompts.clearChequeTitle"),
    html:
      `<div style="text-align:start">` +
      `<label style="font-size:0.85rem;color:#555">${t("financeVouchersA.detail.prompts.clearedOn")}</label>` +
      `<input id="swal-cleared-on" type="date" class="swal2-input" value="${today}" style="margin:4px 0 12px">` +
      `<label style="font-size:0.85rem;color:#555">${t("financeVouchersA.detail.prompts.reconciliationNo")}</label>` +
      `<input id="swal-recon-no" type="text" class="swal2-input" placeholder="${t("financeVouchersA.detail.prompts.reconciliationPlaceholder")}" style="margin:4px 0">` +
      `</div>`,
    showCancelButton: true,
    confirmButtonText: t("common.confirm"),
    cancelButtonText: t("common.cancel"),
    focusConfirm: false,
    preConfirm: () => {
      const clearedOn = document.getElementById("swal-cleared-on").value;
      const reconciliationNo = document.getElementById("swal-recon-no").value.trim();
      if (!clearedOn || !reconciliationNo) {
        Swal.showValidationMessage(t("financeVouchersA.detail.prompts.clearChequeRequired"));
        return false;
      }
      return { clearedOn, reconciliationNo };
    },
  });
  return result.isConfirmed ? result.value : null;
};

const LEGACY_DIMENSION_CODES = ["COST_CENTRE", "ANALYSIS_CODE", "CASH_ALLOCATION"];

// Any dimension beyond the three legacy ones (which already get their own dedicated columns)
// — assigned either manually (Phase 4) or auto-mirrored from an auto-posting source module
// (Phase 3, e.g. Patient/Doctor) — shown compactly as "Type: Value" pairs. VoucherService
// deliberately never resolves ValueName itself (ValueId isn't uniformly resolvable to one
// table), so a Finance-native value's display name is looked up client-side via the Dimension
// Values master API (valueNameById); external dimensions (Patient/Doctor) already carry their
// own cached ExternalValueName from the source module.
const otherDimensionsLabel = (line, valueNameById) => {
  const extras = (line.dimensions ?? []).filter((d) => !LEGACY_DIMENSION_CODES.includes(d.dimensionTypeCode));
  if (extras.length === 0) return "—";
  return extras
    .map((d) => `${d.dimensionTypeName}: ${d.externalValueName || (d.valueId && valueNameById[d.valueId]) || "—"}`)
    .join(", ");
};

const Field = ({ label, value }) => (
  <div>
    <div className="text-xs text-gray-500">{label}</div>
    <div className="font-medium">{value ?? "—"}</div>
  </div>
);

const VoucherDetailPage = () => {
  const t = useT("finance");
  const { lang, date: fmtDate } = useLocaleFormat();
  const fmtDateTime = (iso) => (iso ? new Date(iso).toLocaleString(timeLocale(lang)) : null);
  const router = useRouter();
  const { id } = useParams();
  const { user } = useAuth();
  const [showAudit, setShowAudit] = useState(false);

  const { data: response, isLoading } = useVoucherByIdQuery(id, { skip: !id, refetchOnMountOrArgChange: true });
  const [submitVoucher, { isLoading: isSubmitting }] = useSubmitVoucherMutation();
  const [approveVoucher, { isLoading: isApproving }] = useApproveVoucherMutation();
  const [returnVoucher, { isLoading: isReturning }] = useReturnVoucherMutation();
  const [postVoucher, { isLoading: isPosting }] = usePostVoucherMutation();
  const [cancelVoucher, { isLoading: isCancelling }] = useCancelVoucherMutation();
  const [clearCheque, { isLoading: isClearing }] = useClearChequeMutation();
  const { data: dimensionValuesResponse } = useDimensionValuesQuery();
  const valueNameById = useMemo(() => {
    const map = {};
    for (const v of dimensionValuesResponse?.data ?? []) map[v.id] = `${v.code} - ${v.name}`;
    return map;
  }, [dimensionValuesResponse]);

  const voucher = response?.data;
  const busy = isSubmitting || isApproving || isReturning || isPosting || isCancelling;

  // Mirrors the legacy print handler's Payee/Cheque-No/Report-Name derivation
  // (FrmUnPassedVoucher.aspx.cs BTN_VCHPRINT_Click): Payee falls back through
  // party account -> free-text payee -> first line's account, cheque numbers
  // are deduped and comma-joined across every line, and the title is built
  // from the day-book type + payment/receipt flag (e.g. "CASH BOOK - PAYMENT VOUCHER").
  const printPayee =
    voucher?.partyAccountName ||
    voucher?.payToText ||
    (voucher?.lines?.[0] ? `${voucher.lines[0].accountCode} - ${voucher.lines[0].accountName}` : "—");

  const printChequeNumbers = Array.from(
    new Set((voucher?.lines ?? []).flatMap((l) => (l.cheques ?? []).map((c) => c.instrumentNumber)).filter(Boolean))
  ).join(", ");

  const drCrLabel = (v) => (v ? t(`financeVouchersA.drCr.${keySlug(v)}`, { defaultValue: v }) : v);
  const recFlagLabel = (v) =>
    v ? t(`financeVouchersA.recFlag.${keySlug(v)}`, { defaultValue: v }) : v;
  const printTitle = voucher
    ? (voucher.recFlag
        ? `${voucher.dayBookTypeName} - ${t(`financeVouchersA.print.titleByFlag.${keySlug(voucher.recFlag)}`, { defaultValue: `${voucher.recFlag} Voucher` })}`
        : `${voucher.dayBookTypeName} ${t("financeVouchersA.print.voucher")}`
      ).toUpperCase()
    : "";

  const runAction = async (mutationPromise, successMessage) => {
    const result = await mutationPromise;
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(successMessage);
  };

  const handleSubmit = () => runAction(submitVoucher(id), t("financeVouchersA.detail.messages.submitted"));
  const handleApprove = () => runAction(approveVoucher(id), t("financeVouchersA.detail.messages.approved"));
  const handlePost = () => runAction(postVoucher(id), t("financeVouchersA.detail.messages.posted"));

  const handleReturn = async () => {
    const reason = await promptReason(t("financeVouchersA.detail.prompts.returnTitle"), t);
    if (!reason) return;
    runAction(returnVoucher({ id, reason }), t("financeVouchersA.detail.messages.returned"));
  };

  const handleCancel = async () => {
    const reason = await promptReason(t("financeVouchersA.detail.prompts.cancelTitle"), t);
    if (!reason) return;
    runAction(cancelVoucher({ id, reason }), t("financeVouchersA.detail.messages.cancelled"));
  };

  const handleClearCheque = async (chequeId) => {
    const result = await promptClearCheque(t);
    if (!result) return;
    runAction(clearCheque({ voucherId: id, chequeId, ...result }), t("financeVouchersA.detail.messages.chequeCleared"));
  };

  if (isLoading || !voucher) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64"><p>{t("common.loading")}</p></div>
      </div>
    );
  }

  // Approve/Post/Submit/Return/Cancel are Finance-role-only actions — a user from another
  // module (e.g. billing desk, via the Invoice "View voucher" link) can see the voucher but
  // must go through the real approval routing chain, not act on it themselves.
  const isFinanceUser = user?.userData?.user?.role === "Finance";

  const hasActions =
    isFinanceUser &&
    (voucher.status === "Draft" || voucher.status === "Returned" ||
    voucher.status === "Submitted" || voucher.status === "Approved" ||
    (voucher.status === "Posted" && !voucher.isReversed));

  const isEditable = voucher.status === "Draft" || voucher.status === "Returned";

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 print:mt-0 print:bg-white print:p-0 w-full">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 14mm;
          }
        }
      `}</style>

      <div className="print:hidden">
      <Link href="/dashboard/financeVouchers" className="mb-3 group flex items-center gap-2 text-sm duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-4 h-4" /> {t("common.back")}
      </Link>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-xl font-bold"><bdi>{voucher.voucherNumber || voucher.controlNumber}</bdi></h1>
          <StatusBadge status={voucher.status} />
          {voucher.sourceModule && (
            <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2 py-1 rounded">
              {t("financeVouchersA.detail.autoPostedFrom", { module: voucher.sourceModule })}
              {voucher.sourceDocumentNumber && <> — <bdi>{voucher.sourceDocumentNumber}</bdi></>}
            </span>
          )}
          {voucher.sourceModule === "Invoice" && voucher.sourceDocumentId && (
            <Link
              href={`/dashboard/invoiceView?InvoiceId=${voucher.sourceDocumentId}`}
              className="text-xs text-(--primary-red) hover:underline"
            >
              {t("financeVouchersA.detail.viewSourceInvoice")}
            </Link>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isEditable && (
            <Button type="button" variant="outline" onClick={() => router.push(`/dashboard/financeVouchers/${id}/edit`)}>
              <FiEdit2 className="w-4 h-4" /> {t("common.edit")}
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => window.print()}>
            <FiPrinter className="w-4 h-4" /> {t("common.print")}
          </Button>
        </div>
      </div>

      <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financeVouchersA.detail.title")}</CardTitle>
          {(voucher.isReversed || voucher.reversalOfVoucherId) && (
            <CardDescription className="text-xs">
              {voucher.isReversed && `${t("financeVouchersA.detail.reversedNote")} `}
              {voucher.reversalOfVoucherId && t("financeVouchersA.detail.reversalNote")}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 p-4">
          <Field label={t("financeVouchersA.detail.fields.controlNumber")} value={voucher.controlNumber && <bdi>{voucher.controlNumber}</bdi>} />
          <Field label={t("financeVouchersA.detail.fields.voucherNumber")} value={voucher.voucherNumber && <bdi>{voucher.voucherNumber}</bdi>} />
          <Field label={t("financeVouchersA.detail.fields.dayBookType")} value={`${voucher.dayBookTypeCode} - ${voucher.dayBookTypeName}`} />
          <Field
            label={t("financeVouchersA.detail.fields.category")}
            value={voucher.dayBookCategory ? t(`financeVouchersA.category.${keySlug(voucher.dayBookCategory)}`, { defaultValue: voucher.dayBookCategory }) : null}
          />
          <Field label={t("financeVouchersA.detail.fields.accountingPeriod")} value={voucher.accountingPeriodCode && <bdi>{voucher.accountingPeriodCode}</bdi>} />
          <Field label={t("financeVouchersA.detail.fields.voucherDate")} value={<bdi>{fmtDate(voucher.voucherDate)}</bdi>} />
          <Field label={t("financeVouchersA.detail.fields.paymentReceipt")} value={recFlagLabel(voucher.recFlag)} />
          {voucher.partyAccountName && <Field label={t("financeVouchersA.detail.fields.partyAccount")} value={voucher.partyAccountName} />}
          {voucher.payToText && <Field label={t("financeVouchersA.detail.fields.payTo")} value={voucher.payToText} />}
          {voucher.billNo && <Field label={t("financeVouchersA.detail.fields.billNo")} value={<bdi>{voucher.billNo}</bdi>} />}
          {voucher.billDate && <Field label={t("financeVouchersA.detail.fields.billDate")} value={<bdi>{fmtDate(voucher.billDate)}</bdi>} />}
          {voucher.billAmount && <Field label={t("financeVouchersA.detail.fields.billAmount")} value={<bdi>{voucher.billAmount}</bdi>} />}
          <Field label={t("financeVouchersA.detail.fields.totalDebit")} value={<bdi>{Number(voucher.totalDebit).toLocaleString("en-US")}</bdi>} />
          <Field label={t("financeVouchersA.detail.fields.totalCredit")} value={<bdi>{Number(voucher.totalCredit).toLocaleString("en-US")}</bdi>} />
          <Field label={t("financeVouchersA.detail.fields.amount")} value={<bdi>{Number(voucher.amount).toLocaleString("en-US")}</bdi>} />
          <div className="col-span-full">
            <div className="text-xs text-gray-500">{t("financeVouchersA.detail.fields.narration")}</div>
            <div className="font-medium">{voucher.narration}</div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financeVouchersA.detail.lines.title")}</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-2.5 text-start">#</th>
                <th className="p-2.5 text-start">{t("financeVouchersA.detail.lines.cols.account")}</th>
                <th className="p-2.5 text-start">{t("financeVouchersA.detail.lines.cols.drCr")}</th>
                <th className="p-2.5 text-start">{t("financeVouchersA.detail.lines.cols.amount")}</th>
                <th className="p-2.5 text-start">{t("financeVouchersA.detail.lines.cols.narration")}</th>
                <th className="p-2.5 text-start">{t("financeVouchersA.detail.lines.cols.costCentre")}</th>
                <th className="p-2.5 text-start">{t("financeVouchersA.detail.lines.cols.analysisCode")}</th>
                <th className="p-2.5 text-start">{t("financeVouchersA.detail.lines.cols.cashAllocation")}</th>
                <th className="p-2.5 text-start">{t("financeVouchersA.detail.lines.cols.otherDimensions")}</th>
              </tr>
            </thead>
            <tbody>
              {voucher.lines.map((line) => (
                <tr key={line.id} className="border-t border-gray-200">
                  <td className="p-2.5"><bdi>{line.lineNo}</bdi></td>
                  <td className="p-2.5">{line.accountCode} - {line.accountName}</td>
                  <td className="p-2.5">{drCrLabel(line.drCr)}</td>
                  <td className="p-2.5"><bdi>{Number(line.amount).toLocaleString("en-US")}</bdi></td>
                  <td className="p-2.5">{line.narration || "—"}</td>
                  <td className="p-2.5">
                    <bdi>
                      {line.costCentreSplits?.length > 0
                        ? line.costCentreSplits.map((s) => `${s.costCentreCode} (${Number(s.amount).toLocaleString("en-US")})`).join(", ")
                        : line.costCentreName || "—"}
                    </bdi>
                  </td>
                  <td className="p-2.5">
                    <bdi>
                      {line.analysisCodeSplits?.length > 0
                        ? line.analysisCodeSplits.map((s) => `${s.analysisCodeCode} (${Number(s.amount).toLocaleString("en-US")})`).join(", ")
                        : line.analysisCodeName || "—"}
                    </bdi>
                  </td>
                  <td className="p-2.5">
                    <bdi>
                      {line.cashAllocationSplits?.length > 0
                        ? line.cashAllocationSplits.map((s) => `${s.cashAllocationCodeCode} (${Number(s.amount).toLocaleString("en-US")})`).join(", ")
                        : "—"}
                    </bdi>
                  </td>
                  <td className="p-2.5">{otherDimensionsLabel(line, valueNameById)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {voucher.lines.some((l) => l.cheques?.length > 0) && (
        <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
          <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
            <CardTitle className="text-lg">{t("financeVouchersA.detail.cheques.title")}</CardTitle>
            <CardDescription className="text-xs">{t("financeVouchersA.detail.cheques.note")}</CardDescription>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2.5 text-start">{t("financeVouchersA.detail.cheques.cols.line")}</th>
                  <th className="p-2.5 text-start">{t("financeVouchersA.detail.cheques.cols.type")}</th>
                  <th className="p-2.5 text-start">{t("financeVouchersA.detail.cheques.cols.number")}</th>
                  <th className="p-2.5 text-start">{t("financeVouchersA.detail.cheques.cols.date")}</th>
                  <th className="p-2.5 text-start">{t("financeVouchersA.detail.cheques.cols.drawnOn")}</th>
                  <th className="p-2.5 text-start">{t("financeVouchersA.detail.cheques.cols.amount")}</th>
                  <th className="p-2.5 text-start">{t("financeVouchersA.detail.cheques.cols.status")}</th>
                  <th className="p-2.5 text-start"></th>
                </tr>
              </thead>
              <tbody>
                {voucher.lines.flatMap((line) =>
                  (line.cheques ?? []).map((c) => (
                    <tr key={c.id} className="border-t border-gray-200">
                      <td className="p-2.5"><bdi>{line.lineNo}</bdi></td>
                      <td className="p-2.5">{c.instrumentType}</td>
                      <td className="p-2.5"><bdi>{c.instrumentNumber}</bdi></td>
                      <td className="p-2.5"><bdi>{fmtDate(c.instrumentDate)}</bdi></td>
                      <td className="p-2.5">{c.drawnOnBank || "—"}</td>
                      <td className="p-2.5"><bdi>{Number(c.amount).toLocaleString("en-US")}</bdi></td>
                      <td className="p-2.5">
                        {c.clearedOn ? (
                          <span className="text-green-600">
                            {t("financeVouchersA.detail.cheques.cleared", { date: fmtDate(c.clearedOn), reconNo: c.reconciliationNo })}
                          </span>
                        ) : (
                          <span className="text-gray-400">{t("financeVouchersA.detail.cheques.pending")}</span>
                        )}
                      </td>
                      <td className="p-2.5">
                        {!c.clearedOn && isFinanceUser && (
                          <Button size="sm" variant="outline" disabled={isClearing} onClick={() => handleClearCheque(c.id)}>
                            {t("financeVouchersA.detail.cheques.markCleared")}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      <VoucherAttachmentsPanel voucherId={id} voucherStatus={voucher.status} />

      <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
        <button
          type="button"
          onClick={() => setShowAudit((v) => !v)}
          className="w-full flex items-center justify-between p-4 px-4 border-b border-gray-300 rounded-t-lg"
        >
          <span className="text-lg font-semibold">{t("financeVouchersA.detail.audit.title")}</span>
          {showAudit ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
        </button>
        {showAudit && (
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 text-sm">
            <Field label={t("financeVouchersA.detail.audit.submittedOn")} value={fmtDateTime(voucher.submittedOn) && <bdi>{fmtDateTime(voucher.submittedOn)}</bdi>} />
            <Field label={t("financeVouchersA.detail.audit.approvedOn")} value={fmtDateTime(voucher.approvedOn) && <bdi>{fmtDateTime(voucher.approvedOn)}</bdi>} />
            <Field label={t("financeVouchersA.detail.audit.postedOn")} value={fmtDateTime(voucher.postedOn) && <bdi>{fmtDateTime(voucher.postedOn)}</bdi>} />
            <Field label={t("financeVouchersA.detail.audit.returnedOn")} value={fmtDateTime(voucher.returnedOn) && <bdi>{fmtDateTime(voucher.returnedOn)}</bdi>} />
            <Field label={t("financeVouchersA.detail.audit.returnReason")} value={voucher.returnReason} />
            <Field label={t("financeVouchersA.detail.audit.cancelledOn")} value={fmtDateTime(voucher.cancelledOn) && <bdi>{fmtDateTime(voucher.cancelledOn)}</bdi>} />
            <Field label={t("financeVouchersA.detail.audit.cancelReason")} value={voucher.cancelReason} />
          </CardContent>
        )}
      </Card>

      {hasActions && (
        <div className="sticky bottom-0 -mx-4 md:-mx-6 px-4 md:px-6 py-3 bg-(--main-bg) border-t border-gray-200 flex md:flex-row flex-col justify-end gap-3 z-10">
          {(voucher.status === "Draft" || voucher.status === "Returned") && (
            <Button type="button" variant="danger" onClick={handleSubmit} disabled={busy}>{t("common.submit")}</Button>
          )}
          {voucher.status === "Submitted" && (
            <>
              <Button type="button" variant="outline" onClick={handleReturn} disabled={busy}>{t("financeVouchersA.detail.actions.return")}</Button>
              <Button type="button" variant="danger" onClick={handleApprove} disabled={busy}>{t("financeVouchersA.detail.actions.approve")}</Button>
            </>
          )}
          {voucher.status === "Approved" && (
            <Button type="button" variant="danger" onClick={handlePost} disabled={busy}>{t("financeVouchersA.detail.actions.post")}</Button>
          )}
          {voucher.status === "Posted" && !voucher.isReversed && (
            <Button type="button" variant="dangerOutline" onClick={handleCancel} disabled={busy}>{t("financeVouchersA.detail.actions.cancelReverse")}</Button>
          )}
        </div>
      )}
      </div>

      {/* Print-only formal document — hidden on screen, shown only in the print stylesheet.
          A voucher print is a standalone document (letterhead, signature blocks), not a
          printout of the interactive card layout above. */}
      <div className="hidden print:block">
        <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
          {user?.userData?.user?.tenantName && (
            <div className="text-lg font-bold uppercase tracking-wide text-gray-900">{user.userData.user.tenantName}</div>
          )}
          {user?.userData?.user?.entityName && <div className="text-sm text-gray-600">{user.userData.user.entityName}</div>}
          <div className="text-base font-semibold uppercase tracking-[0.2em] mt-2 text-gray-800">
            {printTitle}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-x-3 gap-y-3 text-sm mb-4">
          <div>
            <div className="text-xs text-gray-500">{t("financeVouchersA.print.controlNo")}</div>
            <div className="font-medium"><bdi>{voucher.controlNumber}</bdi></div>
          </div>
          <div>
            <div className="text-xs text-gray-500">{t("financeVouchersA.print.voucherNo")}</div>
            <div className="font-medium"><bdi>{voucher.voucherNumber || "—"}</bdi></div>
          </div>
          <div>
            <div className="text-xs text-gray-500">{t("financeVouchersA.print.date")}</div>
            <div className="font-medium"><bdi>{fmtDate(voucher.voucherDate)}</bdi></div>
          </div>

          <div className="col-span-2">
            <div className="text-xs text-gray-500">{t("financeVouchersA.print.payee")}</div>
            <div className="font-medium">{printPayee}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">{t("financeVouchersA.print.book")}</div>
            <div className="font-medium">{voucher.dayBookTypeCode} - {voucher.dayBookTypeName}</div>
          </div>

          {printChequeNumbers && (
            <div>
              <div className="text-xs text-gray-500">{t("financeVouchersA.print.chequeNo")}</div>
              <div className="font-medium"><bdi>{printChequeNumbers}</bdi></div>
            </div>
          )}
          {voucher.billNo && (
            <div>
              <div className="text-xs text-gray-500">{t("financeVouchersA.print.billNo")}</div>
              <div className="font-medium">
                <bdi>{voucher.billNo}{voucher.billDate ? ` (${fmtDate(voucher.billDate)})` : ""}</bdi>
              </div>
            </div>
          )}
          {voucher.billAmount != null && (
            <div>
              <div className="text-xs text-gray-500">{t("financeVouchersA.print.billAmount")}</div>
              <div className="font-medium"><bdi>{formatAmount(voucher.billAmount)}</bdi></div>
            </div>
          )}

          <div className="col-span-3">
            <div className="text-xs text-gray-500">{t("financeVouchersA.print.narration")}</div>
            <div className="font-medium">{voucher.narration}</div>
          </div>
        </div>

        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-800 text-start text-xs uppercase tracking-wide text-gray-600">
              <th className="py-2 pe-2 w-10">#</th>
              <th className="py-2 pe-2">{t("financeVouchersA.print.account")}</th>
              <th className="py-2 pe-2">{t("financeVouchersA.print.lineNarration")}</th>
              <th className="py-2 ps-2 text-end w-28">{t("financeVouchersA.print.debit")}</th>
              <th className="py-2 ps-2 text-end w-28">{t("financeVouchersA.print.credit")}</th>
            </tr>
          </thead>
          <tbody>
            {voucher.lines.map((line) => (
              <tr key={line.id} className="border-t border-gray-100">
                <td className="py-1.5 pe-2 text-gray-700"><bdi>{line.lineNo}</bdi></td>
                <td className="py-1.5 pe-2 text-gray-700">{line.accountCode} - {line.accountName}</td>
                <td className="py-1.5 pe-2 text-gray-700">{line.narration || ""}</td>
                <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800">
                  {line.drCr === "Dr" ? <bdi>{formatAmount(line.amount)}</bdi> : ""}
                </td>
                <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800">
                  {line.drCr === "Cr" ? <bdi>{formatAmount(line.amount)}</bdi> : ""}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-800 font-bold text-base">
              <td colSpan={3} className="pt-2 pe-2 text-end">{t("financeVouchersA.print.total")}</td>
              <td className="pt-2 ps-2 text-end tabular-nums"><bdi>{formatAmount(voucher.totalDebit)}</bdi></td>
              <td className="pt-2 ps-2 text-end tabular-nums"><bdi>{formatAmount(voucher.totalCredit)}</bdi></td>
            </tr>
          </tfoot>
        </table>

        <div className="grid grid-cols-3 gap-8 mt-20 text-sm text-center">
          <div className="border-t border-gray-400 pt-2">{t("financeVouchersA.print.preparedBy")}</div>
          <div className="border-t border-gray-400 pt-2">{t("financeVouchersA.print.approvedBy")}</div>
          <div className="border-t border-gray-400 pt-2">{t("financeVouchersA.print.receivedBy")}</div>
        </div>

        <div className="mt-10 text-center text-[11px] text-gray-400">{t("financeVouchersA.print.printedOn")} <bdi>{new Date().toLocaleString(timeLocale(lang))}</bdi></div>
      </div>
    </div>
  );
};

export default VoucherDetailPage;
