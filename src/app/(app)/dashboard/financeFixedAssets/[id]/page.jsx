"use client";

import React from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import { GoArrowLeft } from "react-icons/go";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useFixedAssetByIdQuery,
  useRequestFixedAssetDisposalMutation,
  useApproveFixedAssetDisposalMutation,
} from "@/features/api/financeFixedAssetApi";
import { useDayBookTypesQuery } from "@/features/api/financeVouchersMastersApi";
import { Trans } from "react-i18next";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useAuth } from "@/hooks/useAuth";
import { StatusBadge } from "../constants";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (value, lang) => (value ? new Date(value).toLocaleDateString(dateLocale(lang)) : "—");

// `t` = useT("finance")
const promptDisposal = async (t) => {
  const today = new Date().toISOString().slice(0, 10);
  const result = await Swal.fire({
    title: t("financeFixedAssets.detail.disposalPrompt.title"),
    confirmButtonText: t("common.confirm"),
    cancelButtonText: t("common.cancel"),
    html:
      `<div style="text-align:start">` +
      `<div style="display:block"><label style="display:block;font-size:0.85rem;color:#555">${t("financeFixedAssets.detail.disposalPrompt.disposalDate")}</label>` +
      `<input id="swal-disposal-date" type="date" class="swal2-input" value="${today}" style="display:block;margin:4px 0 12px"></div>` +
      `<div style="display:block"><label style="display:block;font-size:0.85rem;color:#555">${t("financeFixedAssets.detail.disposalPrompt.disposalValue")}</label>` +
      `<input id="swal-disposal-value" type="number" step="any" class="swal2-input" placeholder="0.00" style="display:block;margin:4px 0 12px"></div>` +
      `<div style="display:block"><label style="display:block;font-size:0.85rem;color:#555">${t("financeFixedAssets.detail.disposalPrompt.reason")}</label>` +
      `<textarea id="swal-disposal-reason" class="swal2-textarea" placeholder="${t("financeFixedAssets.detail.disposalPrompt.reasonPlaceholder")}" style="display:block;margin:4px 0"></textarea></div>` +
      `</div>`,
    showCancelButton: true,
    focusConfirm: false,
    preConfirm: () => {
      const disposalDate = document.getElementById("swal-disposal-date").value;
      const disposalValue = document.getElementById("swal-disposal-value").value;
      const reason = document.getElementById("swal-disposal-reason").value.trim();
      if (!disposalDate || disposalValue === "" || !reason) {
        Swal.showValidationMessage(t("financeFixedAssets.detail.disposalPrompt.allRequired"));
        return false;
      }
      return { disposalDate, disposalValue: Number(disposalValue), reason };
    },
  });
  return result.isConfirmed ? result.value : null;
};

// Disposal value > 0 needs a real Cash/Bank day-book to record where the proceeds landed —
// NOT a raw GL account. VoucherService only allows a Cash/Bank day-book's own control account
// to be hit through its implicit RecFlag=Receipt leg, never as an explicit line (confirmed live:
// posting an explicit line straight to Petty Cash was rejected as "a day-book control account —
// it can't be posted to directly"). So the question here is "which book", not "which account" —
// see FixedAssetService.ApproveDisposalAsync.
const promptProceedsDayBook = async (t, disposalValue, dayBookOptions) => {
  const optionsHtml = dayBookOptions.map((d) => `<option value="${d.value}">${d.label}</option>`).join("");
  const result = await Swal.fire({
    title: t("financeFixedAssets.detail.proceedsPrompt.title"),
    confirmButtonText: t("common.confirm"),
    cancelButtonText: t("common.cancel"),
    html:
      `<div style="text-align:start">` +
      `<div style="display:block"><label style="display:block;font-size:0.85rem;color:#555">${t("financeFixedAssets.detail.proceedsPrompt.question", { amount: formatAmount(disposalValue) })}</label>` +
      `<select id="swal-proceeds-daybook" class="swal2-select" style="display:block;margin:8px 0;width:100%"><option value="">${t("financeFixedAssets.detail.proceedsPrompt.select")}</option>${optionsHtml}</select></div>` +
      `</div>`,
    showCancelButton: true,
    focusConfirm: false,
    preConfirm: () => {
      const proceedsDayBookTypeId = document.getElementById("swal-proceeds-daybook").value;
      if (!proceedsDayBookTypeId) {
        Swal.showValidationMessage(t("financeFixedAssets.detail.proceedsPrompt.required"));
        return false;
      }
      return proceedsDayBookTypeId;
    },
  });
  return result.isConfirmed ? result.value : null;
};

const Field = ({ label, value }) => (
  <div>
    <div className="text-xs text-gray-500">{label}</div>
    <div className="font-medium">{value ?? "—"}</div>
  </div>
);

const FixedAssetDetailPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { id } = useParams();
  const { user } = useAuth();

  const { data: response, isLoading } = useFixedAssetByIdQuery(id, { skip: !id, refetchOnMountOrArgChange: true });
  const [requestDisposal, { isLoading: isRequesting }] = useRequestFixedAssetDisposalMutation();
  const [approveDisposal, { isLoading: isApproving }] = useApproveFixedAssetDisposalMutation();
  const { data: dayBookTypesResponse } = useDayBookTypesQuery();

  const asset = response?.data;
  const isFinanceUser = user?.userData?.user?.role === "Finance";

  const handleRequestDisposal = async () => {
    const values = await promptDisposal(t);
    if (!values) return;
    const result = await requestDisposal({ id, disposalDate: values.disposalDate, disposalValue: values.disposalValue, reason: values.reason });
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeFixedAssets.detail.messages.disposalRequested"));
  };

  const handleApproveDisposal = async () => {
    let proceedsDayBookTypeId = null;

    if (Number(asset.disposalValue) > 0) {
      const dayBookOptions = (dayBookTypesResponse?.data ?? [])
        .filter((d) => d.category === "CashBank" && d.isActive)
        .map((d) => ({ value: d.id, label: d.name }));
      proceedsDayBookTypeId = await promptProceedsDayBook(t, asset.disposalValue, dayBookOptions);
      if (!proceedsDayBookTypeId) return;
    } else {
      const confirm = await Swal.fire({
        title: t("financeFixedAssets.detail.approveConfirm.title"),
        text: t("financeFixedAssets.detail.approveConfirm.text"),
        showCancelButton: true,
        confirmButtonText: t("common.confirm"),
        cancelButtonText: t("common.cancel"),
      });
      if (!confirm.isConfirmed) return;
    }

    const result = await approveDisposal({ id, proceedsDayBookTypeId });
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeFixedAssets.detail.messages.disposalApproved"));
  };

  if (isLoading || !asset) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64"><p>{t("common.loading")}</p></div>
      </div>
    );
  }

  const disposalPending = Boolean(asset.disposalRequestedOn) && asset.status !== "Disposed";

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link href="/dashboard/financeFixedAssets" className="mb-3 group flex items-center gap-2 text-sm duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-4 h-4" /> {t("common.back")}
      </Link>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">{asset.code} - {asset.name}</h1>
          <StatusBadge status={asset.status} />
        </div>
        <div className="flex items-center gap-2">
          {asset.status === "Active" && !disposalPending && (
            <Button type="button" variant="outline" onClick={handleRequestDisposal} disabled={isRequesting}>{t("financeFixedAssets.detail.requestDisposal")}</Button>
          )}
          {disposalPending && isFinanceUser && (
            <Button type="button" variant="danger" onClick={handleApproveDisposal} disabled={isApproving}>{t("financeFixedAssets.detail.approveDisposal")}</Button>
          )}
        </div>
      </div>

      {disposalPending && (
        <div className="mb-4 rounded-md border border-amber-300 bg-amber-50 text-amber-800 text-sm px-4 py-2">
          <Trans
            t={t}
            i18nKey="financeFixedAssets.detail.disposalPending"
            values={{ date: formatDate(asset.disposalDate, lang), amount: formatAmount(asset.disposalValue) }}
            components={{ bdi: <bdi /> }}
          />
        </div>
      )}

      <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financeFixedAssets.detail.assetDetails")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4">
          <Field label={t("financeFixedAssets.detail.fields.assetClass")} value={asset.assetClassName} />
          <Field label={t("financeFixedAssets.detail.fields.costCentre")} value={asset.costCentreName ? `${asset.costCentreCode} - ${asset.costCentreName}` : null} />
          <Field label={t("financeFixedAssets.detail.fields.purchaseDate")} value={<bdi>{formatDate(asset.purchaseDate, lang)}</bdi>} />
          <Field label={t("financeFixedAssets.detail.fields.capitalizationDate")} value={<bdi>{formatDate(asset.capitalizationDate, lang)}</bdi>} />
          <Field label={t("financeFixedAssets.detail.fields.cost")} value={<bdi>{formatAmount(asset.cost)}</bdi>} />
          <Field label={t("financeFixedAssets.detail.fields.residualValue")} value={<bdi>{formatAmount(asset.residualValue)}</bdi>} />
          <Field label={t("financeFixedAssets.detail.fields.usefulLifeMonths")} value={asset.usefulLifeMonths} />
          <Field label={t("financeFixedAssets.detail.fields.accumulatedDepreciation")} value={<bdi>{formatAmount(asset.accumulatedDepreciation)}</bdi>} />
          <Field label={t("financeFixedAssets.detail.fields.netBookValue")} value={<bdi>{formatAmount(asset.netBookValue)}</bdi>} />
          {asset.lastReviewedOn && <Field label={t("financeFixedAssets.detail.fields.lastReviewed")} value={<bdi>{formatDate(asset.lastReviewedOn, lang)}</bdi>} />}
        </CardContent>
      </Card>

      {(asset.disposalDate || asset.status === "Disposed") && (
        <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
          <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
            <CardTitle className="text-lg">{t("financeFixedAssets.detail.disposal")}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4">
            <Field label={t("financeFixedAssets.detail.fields.disposalDate")} value={<bdi>{formatDate(asset.disposalDate, lang)}</bdi>} />
            <Field label={t("financeFixedAssets.detail.fields.disposalValue")} value={<bdi>{formatAmount(asset.disposalValue)}</bdi>} />
            <Field label={t("financeFixedAssets.detail.fields.reason")} value={asset.disposalReason} />
            <Field label={t("financeFixedAssets.detail.fields.requestedOn")} value={<bdi>{formatDate(asset.disposalRequestedOn, lang)}</bdi>} />
            {asset.disposalApprovedOn && <Field label={t("financeFixedAssets.detail.fields.approvedOn")} value={<bdi>{formatDate(asset.disposalApprovedOn, lang)}</bdi>} />}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FixedAssetDetailPage;
