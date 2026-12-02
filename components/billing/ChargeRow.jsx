"use client";

import React from "react";
import Link from "next/link";
import { FiRefreshCw, FiSlash } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
import { formatMoney } from "@/lib/billing/currency";

const MODIFIER_STYLE = "rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700";
const ITEM_STYLE = "rounded border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700";
const NO_PRICE_STYLE =
  "rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700";
const PENDING_STYLE =
  "rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700";

// Secondary line of a lab / radiology row: order number, accession, modality, status.
function OrderDetail({ parts }) {
  const tl = useT("lab");
  return parts.map((part, idx) => (
    <React.Fragment key={idx}>
      {idx > 0 && " · "}
      {part.ltr ? (
        <bdi>{part.v}</bdi>
      ) : part.status ? (
        tl(`labBilling.status.${keySlug(part.v)}`, { defaultValue: part.v })
      ) : (
        part.v
      )}
    </React.Fragment>
  ));
}

// One unbilled row of a BillingPanel section.
//   * order rows (laboratory / radiology): a clickable label, price or "not priced"
//   * charge rows (procedures + items used): badges, price-missing hint with a
//     "Refresh price" action, void action (billing staff only)
export default function ChargeRow({
  item,
  source,
  canBill,
  readOnly,
  compact,
  selected,
  onToggle,
  repricing,
  onReprice,
  onVoid,
}) {
  const tl = useT("lab");
  const tb = useT("billing");
  const { date } = useLocaleFormat();
  const pad = compact ? "py-1.5" : "py-2.5";
  const amountCell = (
    <span className="text-sm font-medium text-gray-700">
      {item.billable ? <bdi>{formatMoney(item.amount)}</bdi> : "—"}
    </span>
  );

  if (!item.isCharge) {
    const body = (
      <>
        {canBill && (
          <input
            type="checkbox"
            disabled={!item.billable}
            checked={selected}
            onChange={onToggle}
            className="h-4 w-4 accent-[#ED1B24]"
          />
        )}
        <div className="flex-1">
          <p className="text-sm text-gray-800">{item.name}</p>
          <p className="text-xs text-gray-500">
            <OrderDetail parts={item.detail || []} />
            {!item.billable && ` · ${tl("labBilling.notPriced")}`}
          </p>
        </div>
        {amountCell}
      </>
    );
    return canBill ? (
      <label
        className={`flex items-center gap-3 px-3.5 ${pad} ${
          item.billable ? "cursor-pointer hover:bg-gray-50" : "opacity-50"
        }`}
      >
        {body}
      </label>
    ) : (
      <div className={`flex items-center gap-3 px-3.5 ${pad} ${item.billable ? "" : "opacity-50"}`}>{body}</div>
    );
  }

  const c = item;
  const detail = [];
  if (c.contextNumber) detail.push(<bdi key="ctx">{c.contextNumber}</bdi>);
  if (c.code) detail.push(<bdi key="code">{c.code}</bdi>);
  if (c.chargedOn) detail.push(<React.Fragment key="date">{date(c.chargedOn)}</React.Fragment>);
  if (c.performedByName) detail.push(<React.Fragment key="by">{c.performedByName}</React.Fragment>);
  if (Number(c.quantity) > 1) {
    detail.push(
      <React.Fragment key="qty">
        {tl("labBilling.procedures.qty")} <bdi>{Number(c.quantity)}</bdi>
      </React.Fragment>
    );
  }
  if (c.isItem && c.procedureName) {
    detail.push(<React.Fragment key="for">{tb("billingPanel.forProcedure", { name: c.procedureName })}</React.Fragment>);
  }

  return (
    <div className={`flex items-center gap-3 px-3.5 ${pad}`}>
      {canBill && (
        <input
          type="checkbox"
          disabled={!c.billable}
          checked={selected}
          onChange={onToggle}
          className="h-4 w-4 accent-[#ED1B24]"
        />
      )}
      <div className={`min-w-0 flex-1 ${c.billable ? "" : "opacity-70"}`}>
        <p className="flex flex-wrap items-center gap-2 text-sm text-gray-800">
          {c.description}
          {c.isItem && (
            <span className={ITEM_STYLE}>
              {c.itemKind
                ? tb(`billingPanel.itemKind.${keySlug(c.itemKind)}`, { defaultValue: c.itemKind })
                : tb("billingPanel.item")}
            </span>
          )}
          {c.modifier && (
            <span className={MODIFIER_STYLE} title={tl("labBilling.procedures.modifier")}>
              <bdi>{c.modifier}</bdi>
            </span>
          )}
          {!c.billable && <span className={NO_PRICE_STYLE}>{tl("labBilling.procedures.noPrice")}</span>}
        </p>
        {detail.length > 0 && (
          <p className="text-xs text-gray-500">
            {detail.map((part, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && " · "}
                {part}
              </React.Fragment>
            ))}
          </p>
        )}
        {!c.billable && canBill && (
          <p className="mt-0.5 text-xs text-amber-700">
            {tl("labBilling.procedures.noPriceHint")}{" "}
            <Link href="/dashboard/diagnosticPricing" className="font-medium underline">
              {tl("labBilling.procedures.openPricing")}
            </Link>
          </p>
        )}
      </div>
      {amountCell}
      {readOnly && <span className={PENDING_STYLE}>{tb("billingPanel.status.pending")}</span>}
      {canBill && (
        <div className="flex items-center gap-1">
          {!c.billable && source.capabilities.reprice && (
            <Button type="button" variant="outline" size="sm" disabled={repricing} onClick={onReprice}>
              <FiRefreshCw className="h-3.5 w-3.5" />
              {repricing ? tl("labBilling.procedures.refreshing") : tl("labBilling.procedures.refreshPrice")}
            </Button>
          )}
          {source.capabilities.void && (
            <button
              type="button"
              onClick={onVoid}
              title={tl("labBilling.procedures.void")}
              aria-label={tl("labBilling.procedures.void")}
              className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
            >
              <FiSlash className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
