"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FiPackage, FiPlus, FiRotateCcw, FiTrash2 } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";
import {
  useGetItemUsageQuery,
  useRecordItemUsageMutation,
  useReverseItemUsageMutation,
  useGetProcedureKitQuery,
} from "@/features/api/itemUsageApi";
import { handleApiError, handleApiSuccess, showWarning } from "@/utils/alertServices";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { formatMoney } from "@/lib/billing/currency";
import ItemSearchPicker, { kindStyle } from "./ItemSearchPicker";

// Items / consumables used in ONE procedure or case — the supply-charge capture
// screen (Epic Supply Chain/OpTime supply charge capture, Oracle Health
// Materials Management/SurgiNet "preference card"):
//   * items are charged ON USE: recording a usage deducts stock (FEFO batch) and
//     creates a Pending Clinical_Charge server-side,
//   * the procedure's default kit pre-fills the picker ("Apply default kit" adds only
//     Default-role items); kit items flagged bundled are costed but NOT charged,
//   * the kit's optional add-ons (itemRole 'AddOn') are offered as "Suggested add-ons"
//     chips — never auto-applied; the free item search covers anything else,
//   * a usage is corrected by REVERSING it (stock restored, pending charge voided);
//     once the charge is billed it can only be corrected with a credit note.
//
// Props
//   contextType        'OPDProcedure' | 'OTCase' | 'EndoCase'   (required)
//   contextId          the procedure / case id                    (required)
//   patientId          accepted for symmetry with BillingPanel; the API resolves the
//                      patient from the context so it is not sent
//   procedureMasterId? enables "Apply default kit" (OPD_ProcedureMaster id)
//   readOnly?          list only: no add picker, no reverse
//   compact?           denser variant for embedding in other screens
const MODE_STYLE = {
  Billable: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Bundled: "border-sky-200 bg-sky-50 text-sky-700",
  Waived: "border-gray-200 bg-gray-50 text-gray-600",
};
const CHARGE_STYLE = {
  Pending: "border-amber-200 bg-amber-50 text-amber-700",
  Billed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Voided: "border-gray-200 bg-gray-50 text-gray-500",
  NoPrice: "border-red-200 bg-red-50 text-red-700",
};
const BILLING_MODES = ["Billable", "Bundled", "Waived"];
const BILLING_ROLES = ["admin", "backoffice", "accountant", "billing"];

const chip = (style, label) => (
  <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${style}`}>{label}</span>
);

const errorText = (error, fallback) =>
  error?.data || error?.error ? error : typeof error?.message === "string" && error.message ? error.message : fallback;

// Billing-mode override (Bundled/Waived/Billable) is a billing decision — only
// billing staff see it; everyone else records usage and the server decides the mode.
function useCanOverrideBilling() {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const role = String(getCurrentUser()?.role || "")
      .toLowerCase()
      .replace(/[^a-z]/g, "");
    setAllowed(BILLING_ROLES.some((r) => role.includes(r)));
  }, []);
  return allowed;
}

const normalizeDraft = (src, qty) => ({
  itemId: src.itemId ?? src.id,
  name: src.itemName ?? src.name,
  code: src.itemCode ?? src.code,
  itemKind: src.itemKind,
  unit: src.unit,
  salePrice: src.salePrice,
  isStockItem: src.isStockItem,
  availableQty: src.availableQty,
  qty,
  billingMode: "",
  kitBundled: Boolean(src.isBundled),
  kitAddOn: src.itemRole === "AddOn",
});

const kitList = (res) => res?.data ?? (Array.isArray(res) ? res : []);

export default function ItemsUsedPanel({
  contextType,
  contextId,
  procedureMasterId,
  readOnly = false,
  compact = false,
}) {
  const t = useT("billing");
  const { date } = useLocaleFormat();
  const canOverride = useCanOverrideBilling();

  const [draft, setDraft] = useState([]);
  const [notes, setNotes] = useState("");
  const [reverseTarget, setReverseTarget] = useState(null);
  const [reverseReason, setReverseReason] = useState("");

  const { data: resp, isLoading, refetch } = useGetItemUsageQuery({ contextType, contextId }, { skip: !contextId });
  const [recordUsage, { isLoading: recording }] = useRecordItemUsageMutation();
  const [reverseUsage, { isLoading: reversing }] = useReverseItemUsageMutation();
  // Kit rows feed both "Apply default kit" and the "Suggested add-ons" chips. The kit is
  // also edited from the Service Master (another api slice), hence the refetch on mount.
  const {
    data: kitResp,
    isFetching: loadingKit,
    refetch: refetchKit,
  } = useGetProcedureKitQuery(procedureMasterId, {
    skip: !procedureMasterId || readOnly,
    refetchOnMountOrArgChange: true,
  });

  const rows = useMemo(() => resp?.data ?? (Array.isArray(resp) ? resp : []), [resp]);
  const active = rows.filter((r) => r.status !== "Reversed");
  const billableTotal = active
    .filter((r) => r.billingMode === "Billable")
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const bundledCount = active.filter((r) => r.billingMode === "Bundled").length;

  const cell = compact ? "px-2 py-1.5" : "px-3 py-2.5";

  // ---- draft (items about to be recorded) --------------------------------
  const addToDraft = (item) =>
    setDraft((prev) =>
      prev.some((d) => d.itemId === item.id) ? prev : [...prev, normalizeDraft(item, 1)]
    );
  const patchDraft = (itemId, patch) =>
    setDraft((prev) => prev.map((d) => (d.itemId === itemId ? { ...d, ...patch } : d)));
  const removeDraft = (itemId) => setDraft((prev) => prev.filter((d) => d.itemId !== itemId));

  const qtyValid = (d) => Number(d.qty) > 0;
  const allValid = draft.length > 0 && draft.every(qtyValid);

  // Optional add-ons of the kit not already queued or recorded.
  const addOns = kitList(kitResp).filter(
    (k) =>
      k.itemRole === "AddOn" &&
      !draft.some((d) => d.itemId === k.itemId) &&
      !active.some((r) => r.itemId === k.itemId)
  );

  const addAddOn = (k) =>
    setDraft((prev) =>
      prev.some((d) => d.itemId === k.itemId) ? prev : [...prev, normalizeDraft(k, Number(k.defaultQty) || 1)]
    );

  const handleApplyKit = async () => {
    try {
      const res = await refetchKit().unwrap();
      const allKit = kitList(res);
      // Only the Default-role items are auto-applied; add-ons stay optional chips.
      const kit = allKit.filter((k) => k.itemRole !== "AddOn");
      if (kit.length === 0) {
        showWarning(allKit.length > 0 ? t("itemsUsed.kit.onlyAddOns") : t("itemsUsed.kit.empty"));
        return;
      }
      // Kit rows not already in the draft are appended with their default qty;
      // bundled ones keep a "Bundled (kit)" tag (the server applies the mode).
      const fresh = kit.filter((k) => !draft.some((d) => d.itemId === k.itemId));
      if (fresh.length === 0) {
        showWarning(t("itemsUsed.kit.alreadyApplied"));
        return;
      }
      setDraft((prev) => [
        ...prev,
        ...fresh
          .filter((k) => !prev.some((d) => d.itemId === k.itemId))
          .map((k) => normalizeDraft(k, Number(k.defaultQty) || 1)),
      ]);
      handleApiSuccess(t("itemsUsed.kit.applied", { count: fresh.length }));
    } catch (error) {
      handleApiError(errorText(error, t("itemsUsed.kit.loadFailed")));
    }
  };

  const handleRecord = async () => {
    if (!allValid) return;
    try {
      await recordUsage({
        contextType,
        contextId,
        items: draft.map((d) => ({
          itemId: d.itemId,
          qty: Number(d.qty),
          ...(canOverride && d.billingMode ? { billingMode: d.billingMode } : {}),
        })),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      }).unwrap();
      handleApiSuccess(t("itemsUsed.recorded", { count: draft.length }));
      setDraft([]);
      setNotes("");
      await refetch();
    } catch (error) {
      // Stock-insufficient / expired-batch / state errors come back as the backend message.
      handleApiError(errorText(error, t("itemsUsed.recordFailed")));
    }
  };

  // ---- reverse ------------------------------------------------------------
  const closeReverse = () => {
    if (reversing) return;
    setReverseTarget(null);
    setReverseReason("");
  };

  const handleReverse = async () => {
    const reason = reverseReason.trim();
    if (!reverseTarget || !reason) return;
    try {
      await reverseUsage({ id: reverseTarget.id, reason }).unwrap();
      setReverseTarget(null);
      setReverseReason("");
      handleApiSuccess(t("itemsUsed.reverse.done"));
      await refetch();
    } catch (error) {
      handleApiError(errorText(error, t("itemsUsed.reverse.failed")));
    }
  };

  const chargeChip = (r) => {
    if (r.billingMode !== "Billable") return <span className="text-gray-400">—</span>;
    if (r.chargeStatus === "Pending" && !(Number(r.unitPrice) > 0)) {
      return chip(CHARGE_STYLE.NoPrice, t("itemsUsed.chargeStatus.noPrice"));
    }
    const key = r.chargeStatus || "Pending";
    return chip(CHARGE_STYLE[key] || CHARGE_STYLE.Pending, t(`itemsUsed.chargeStatus.${key}`, { defaultValue: key }));
  };

  return (
    <div className={compact ? "space-y-3" : "space-y-4"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-semibold text-gray-800">
          <FiPackage className="h-4 w-4 text-gray-500" />
          {t("itemsUsed.title")}
        </span>
        <span className="text-xs text-gray-400">{t("itemsUsed.itemCount", { count: active.length })}</span>
      </div>

      {/* ------------------------------ used items ------------------------------ */}
      {isLoading ? (
        <p className="text-sm text-gray-400">{t("itemsUsed.loading")}</p>
      ) : rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-200 p-5 text-center text-sm text-gray-400">
          {t("itemsUsed.empty")}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className={`w-full border-collapse ${compact ? "text-xs" : "text-sm"}`}>
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
                <th className={`${cell} text-start font-medium`}>{t("itemsUsed.cols.item")}</th>
                <th className={`${cell} text-start font-medium`}>{t("itemsUsed.cols.batch")}</th>
                <th className={`${cell} text-end font-medium`}>{t("itemsUsed.cols.qty")}</th>
                <th className={`${cell} text-end font-medium`}>{t("itemsUsed.cols.unitPrice")}</th>
                <th className={`${cell} text-end font-medium`}>{t("itemsUsed.cols.amount")}</th>
                <th className={`${cell} text-start font-medium`}>{t("itemsUsed.cols.mode")}</th>
                <th className={`${cell} text-start font-medium`}>{t("itemsUsed.cols.charge")}</th>
                {!readOnly && <th className={`${cell} w-10`} />}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((r) => {
                const reversed = r.status === "Reversed";
                const billed = r.chargeStatus === "Billed";
                return (
                  <tr key={r.id} className={reversed ? "text-gray-400 line-through" : "text-gray-800"}>
                    <td className={cell}>
                      <span className="flex flex-wrap items-center gap-1.5">
                        {r.itemName}
                        {r.itemKind && !compact && (
                          <span
                            className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold no-underline ${kindStyle(
                              r.itemKind
                            )}`}
                          >
                            {t(`itemsUsed.kind.${r.itemKind}`, { defaultValue: r.itemKind })}
                          </span>
                        )}
                        {reversed && (
                          <span className="rounded-full border border-gray-200 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500 no-underline">
                            {t("itemsUsed.reversed")}
                          </span>
                        )}
                      </span>
                      <span className="block text-[11px] text-gray-500">
                        {r.itemCode && <bdi>{r.itemCode}</bdi>}
                        {r.usedOn && (
                          <>
                            {r.itemCode ? " · " : ""}
                            {date(r.usedOn)}
                          </>
                        )}
                        {r.usedByName && <> · {r.usedByName}</>}
                      </span>
                    </td>
                    <td className={cell}>
                      <bdi>{r.batchNo || "—"}</bdi>
                    </td>
                    <td className={`${cell} text-end`}>
                      <bdi>{Number(r.qty)}</bdi>
                      {r.unit ? <span className="ms-1 text-[11px] text-gray-500">{r.unit}</span> : null}
                    </td>
                    <td className={`${cell} text-end`}>
                      <bdi>{formatMoney(r.unitPrice)}</bdi>
                    </td>
                    <td className={`${cell} text-end font-medium`}>
                      <bdi>{formatMoney(r.amount)}</bdi>
                    </td>
                    <td className={cell}>
                      {chip(
                        MODE_STYLE[r.billingMode] || MODE_STYLE.Waived,
                        t(`itemsUsed.mode.${r.billingMode}`, { defaultValue: r.billingMode })
                      )}
                    </td>
                    <td className={cell}>{reversed ? <span className="text-gray-400">—</span> : chargeChip(r)}</td>
                    {!readOnly && (
                      <td className={`${cell} text-end`}>
                        {!reversed && (
                          <button
                            type="button"
                            disabled={billed}
                            onClick={() => setReverseTarget(r)}
                            title={billed ? t("itemsUsed.reverse.billedHint") : t("itemsUsed.reverse.action")}
                            aria-label={billed ? t("itemsUsed.reverse.billedHint") : t("itemsUsed.reverse.action")}
                            className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-400"
                          >
                            <FiRotateCcw className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {rows.length > 0 && (
        <div className="flex flex-wrap items-end justify-between gap-2">
          <p className="text-xs text-gray-500">
            {bundledCount > 0 ? t("itemsUsed.bundledCount", { count: bundledCount }) : ""}
          </p>
          <div className="text-end">
            <p className="text-xs text-gray-500">{t("itemsUsed.billableTotal")}</p>
            <p className={`${compact ? "text-base" : "text-lg"} font-semibold text-gray-800`}>
              <bdi>{formatMoney(billableTotal)}</bdi>
            </p>
          </div>
        </div>
      )}

      {/* ------------------------------ add items ------------------------------- */}
      {!readOnly && (
        <div className="rounded-lg border border-gray-200 bg-gray-50/60 p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-gray-700">
              <FiPlus className="h-3.5 w-3.5" />
              {t("itemsUsed.add.title")}
            </span>
            {procedureMasterId && (
              <Button type="button" variant="outline" size="sm" disabled={loadingKit} onClick={handleApplyKit}>
                {loadingKit ? t("itemsUsed.kit.loading") : t("itemsUsed.kit.apply")}
              </Button>
            )}
          </div>

          {addOns.length > 0 && (
            <div className="mb-3 rounded-md border border-dashed border-gray-300 bg-white p-2.5">
              <p className="text-xs font-medium text-gray-700">{t("itemsUsed.kit.addOnsTitle")}</p>
              <p className="mb-2 text-[11px] text-gray-500">{t("itemsUsed.kit.addOnsHint")}</p>
              <div className="flex flex-wrap gap-1.5">
                {addOns.map((k) => (
                  <button
                    key={k.itemId}
                    type="button"
                    onClick={() => addAddOn(k)}
                    aria-label={t("itemsUsed.kit.addOnAdd", { name: k.itemName })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs text-violet-800 transition hover:bg-violet-100"
                  >
                    <FiPlus className="h-3 w-3" />
                    <span>{k.itemName}</span>
                    <span className="text-[11px] text-violet-600">
                      {Number(k.salePrice) > 0 ? <bdi>{formatMoney(k.salePrice)}</bdi> : t("itemsUsed.picker.notPriced")}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <ItemSearchPicker
            contextType={contextType}
            excludeIds={draft.map((d) => d.itemId)}
            onSelect={addToDraft}
          />

          {draft.length > 0 && (
            <div className="mt-3 space-y-2">
              {draft.map((d) => {
                const stock = d.isStockItem === false ? null : d.availableQty;
                const overStock = stock !== null && stock !== undefined && Number(d.qty) > Number(stock);
                return (
                  <div key={d.itemId} className="rounded-md border border-gray-200 bg-white p-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="min-w-[10rem] flex-1">
                        <p className="flex flex-wrap items-center gap-1.5 text-sm text-gray-800">
                          {d.name}
                          {d.itemKind && (
                            <span
                              className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${kindStyle(
                                d.itemKind
                              )}`}
                            >
                              {t(`itemsUsed.kind.${d.itemKind}`, { defaultValue: d.itemKind })}
                            </span>
                          )}
                          {d.kitAddOn && chip("border-violet-200 bg-violet-50 text-violet-700", t("itemsUsed.kit.addOnTag"))}
                          {d.kitBundled && chip(MODE_STYLE.Bundled, t("itemsUsed.kit.bundledTag"))}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {d.code && <bdi>{d.code}</bdi>}
                          {Number(d.salePrice) > 0 ? (
                            <>
                              {d.code ? " · " : ""}
                              <bdi>{formatMoney(d.salePrice)}</bdi>
                            </>
                          ) : (
                            <span className="text-amber-700">
                              {d.code ? " · " : ""}
                              {t("itemsUsed.picker.notPriced")}
                            </span>
                          )}
                          {stock !== null && stock !== undefined && (
                            <>
                              {" · "}
                              {t("itemsUsed.picker.inStock")} <bdi>{Number(stock)}</bdi>
                            </>
                          )}
                        </p>
                      </div>

                      <label className="flex flex-col text-[11px] text-gray-500">
                        {t("itemsUsed.add.qty")}
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={d.qty}
                          onChange={(e) => patchDraft(d.itemId, { qty: e.target.value })}
                          className={`w-24 rounded-md border p-1.5 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-[#446986]/10 ${
                            qtyValid(d) ? "border-gray-200 focus:border-[#446986]" : "border-red-300"
                          }`}
                        />
                      </label>

                      {canOverride && (
                        <label className="flex flex-col text-[11px] text-gray-500">
                          {t("itemsUsed.add.mode")}
                          <select
                            value={d.billingMode}
                            onChange={(e) => patchDraft(d.itemId, { billingMode: e.target.value })}
                            className="rounded-md border border-gray-200 bg-white p-1.5 text-sm text-gray-700 outline-none focus:border-[#446986]"
                          >
                            <option value="">{t("itemsUsed.add.modeAuto")}</option>
                            {BILLING_MODES.map((m) => (
                              <option key={m} value={m}>
                                {t(`itemsUsed.mode.${m}`)}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      <button
                        type="button"
                        onClick={() => removeDraft(d.itemId)}
                        title={t("itemsUsed.add.remove")}
                        aria-label={t("itemsUsed.add.remove")}
                        className="self-end rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {overStock && <p className="mt-1 text-[11px] text-red-600">{t("itemsUsed.add.exceedsStock")}</p>}
                  </div>
                );
              })}

              <input
                type="text"
                maxLength={300}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t("itemsUsed.add.notesPlaceholder")}
                aria-label={t("itemsUsed.add.notesPlaceholder")}
                className="w-full rounded-lg border border-gray-200 bg-white p-2 text-sm text-gray-700 outline-none focus:border-[#446986]"
              />

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" disabled={recording} onClick={() => setDraft([])}>
                  {t("itemsUsed.add.clear")}
                </Button>
                <Button type="button" variant="danger" size="sm" disabled={!allValid || recording} onClick={handleRecord}>
                  {recording ? t("itemsUsed.add.recording") : t("itemsUsed.add.record", { count: draft.length })}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------- reverse -------------------------------- */}
      <Dialog open={!!reverseTarget} onOpenChange={(open) => (open ? null : closeReverse())}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader className="">
            <DialogTitle className="">{t("itemsUsed.reverse.title")}</DialogTitle>
            <DialogDescription className="">
              {t("itemsUsed.reverse.warning", { name: reverseTarget?.itemName || "" })}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-medium text-gray-700">
              {t("itemsUsed.reverse.reason")} <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={reverseReason}
              onChange={(e) => setReverseReason(e.target.value)}
              placeholder={t("itemsUsed.reverse.reasonPlaceholder")}
              className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10"
            />
            <span className="self-end text-[11px] text-gray-400">
              <bdi>{reverseReason.length}/300</bdi>
            </span>
          </div>
          <DialogFooter className="">
            <Button type="button" variant="outline" onClick={closeReverse} disabled={reversing}>
              {t("itemsUsed.reverse.keep")}
            </Button>
            <Button type="button" variant="danger" onClick={handleReverse} disabled={reversing || !reverseReason.trim()}>
              {reversing ? t("itemsUsed.reverse.reversing") : t("itemsUsed.reverse.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
