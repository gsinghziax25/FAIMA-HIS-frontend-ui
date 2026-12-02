"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiAlertTriangle, FiChevronDown, FiRefreshCw } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import {
  useGetMissingPriceChargesQuery,
  useRepriceChargesMutation,
} from "@/features/api/procedureBillingApi";
import { handleApiError, handleApiSuccess, showWarning } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { asList } from "./billingShared";

// Missing-charges worklist (Epic "charge review / missing charges" queue): procedure
// and item charges that were captured when a procedure was completed but had no price on the
// chargemaster. Entity-wide — shown whether or not a patient is selected. Billing
// prices the procedure under Diagnostic Pricing, then refreshes the snapshot here so
// the charge becomes billable.
export default function MissingChargesPanel({ canReprice = true }) {
  const t = useT("lab");
  const { date } = useLocaleFormat();
  const [open, setOpen] = useState(true);
  const { data: resp, refetch } = useGetMissingPriceChargesQuery();
  const [repriceCharges, { isLoading: repricing }] = useRepriceChargesMutation();

  const list = asList(resp);

  const handleRefreshAll = async () => {
    try {
      const res = await repriceCharges({ chargeIds: list.map((c) => c.id) }).unwrap();
      const stillMissing = asList(res).filter((c) => c.priceMissing).length;
      if (stillMissing > 0) showWarning(t("labBilling.missing.stillMissing", { count: stillMissing }));
      else handleApiSuccess(t("labBilling.procedures.repriced"));
      await refetch();
    } catch (error) {
      handleApiError(error?.data ? error : t("labBilling.procedures.repriceFailed"));
    }
  };

  if (list.length === 0) return null;

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 bg-amber-50 px-5 py-3 text-start"
      >
        <FiAlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-amber-900">
            {t("labBilling.missing.title")}{" "}
            <span className="ms-1 rounded-full bg-amber-200 px-2 py-0.5 text-xs">
              <bdi>{list.length}</bdi>
            </span>
          </p>
          <p className="text-xs text-amber-800">{t("labBilling.missing.subtitle")}</p>
        </div>
        <FiChevronDown className={`h-4 w-4 shrink-0 text-amber-700 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="p-5">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            {canReprice && (
              <Button type="button" variant="outline" size="sm" disabled={repricing} onClick={handleRefreshAll}>
                <FiRefreshCw className="h-3.5 w-3.5" />
                {repricing ? t("labBilling.procedures.refreshing") : t("labBilling.missing.refreshAll")}
              </Button>
            )}
            <Link href="/dashboard/diagnosticPricing" className="text-xs font-medium text-[#446986] underline">
              {t("labBilling.procedures.openPricing")}
            </Link>
          </div>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-start text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-3 py-2 text-start">{t("labBilling.missing.columns.procedure")}</th>
                  <th className="px-3 py-2 text-start">{t("labBilling.missing.columns.code")}</th>
                  <th className="px-3 py-2 text-start">{t("labBilling.missing.columns.visit")}</th>
                  <th className="px-3 py-2 text-start">{t("labBilling.missing.columns.performed")}</th>
                  <th className="px-3 py-2 text-start">{t("labBilling.missing.columns.by")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {list.map((c) => (
                  <tr key={c.id}>
                    <td className="px-3 py-2 text-gray-800">
                      {c.description}
                      {c.modifier && (
                        <span className="ms-2 rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                          <bdi>{c.modifier}</bdi>
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-blue-700">
                      <bdi>{c.code || "—"}</bdi>
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-600">
                      <bdi>{c.visitNumber || "—"}</bdi>
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-600">{c.chargedOn ? date(c.chargedOn) : "—"}</td>
                    <td className="px-3 py-2 text-xs text-gray-600">{c.performedByName || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
