"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FiArrowDown, FiArrowUp, FiTrash2 } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetProcedureKitQuery, useSaveProcedureKitMutation } from "@/features/api/itemUsageApi";
import ItemSearchPicker, { kindStyle } from "@/components/billing/ItemSearchPicker";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { formatMoney } from "@/lib/billing/currency";

// Default kit + optional add-ons of a procedure master — Oracle Health SurgiNet
// preference card / Epic OpTime procedure supply list with "pick list" items. Default
// items pre-fill the "Items used" panel when the procedure is performed; add-ons are
// only suggested there. Items flagged "Bundled in fee" are costed but never charged
// separately (they are covered by the procedure price). The rows are the SAME
// InventoryServiceItem rows the Service Master consumable mapping edits (keyed by the
// procedure's billable SubService). Saved as a whole set (`PUT api/opd/item-usage/kit/{id}`).
const ROLES = ["Default", "AddOn"];

const fromServer = (k) => ({
  itemId: k.itemId,
  itemCode: k.itemCode,
  itemName: k.itemName,
  itemKind: k.itemKind,
  unit: k.unit,
  salePrice: k.salePrice,
  defaultQty: String(k.defaultQty ?? 1),
  isBundled: Boolean(k.isBundled),
  itemRole: k.itemRole === "AddOn" ? "AddOn" : "Default",
});

const errorText = (error, fallback) =>
  error?.data || error?.error ? error : typeof error?.message === "string" && error.message ? error.message : fallback;

export default function KitEditor({ procedureMasterId }) {
  const t = useT("opd");
  const tBill = useT("billing");

  const { data: resp, isLoading } = useGetProcedureKitQuery(procedureMasterId, {
    skip: !procedureMasterId,
    // The same rows are edited from the Service Master (another api slice, so no tag sync).
    refetchOnMountOrArgChange: true,
  });
  const [saveKit, { isLoading: saving }] = useSaveProcedureKitMutation();

  const [rows, setRows] = useState([]);
  const [dirty, setDirty] = useState(false);

  const serverRows = useMemo(() => {
    const list = resp?.data ?? (Array.isArray(resp) ? resp : []);
    return list.map(fromServer);
  }, [resp]);

  // Load / reload from the server unless the user has unsaved edits.
  useEffect(() => {
    if (!dirty) setRows(serverRows);
  }, [serverRows, dirty]);

  const edit = (updater) => {
    setRows(updater);
    setDirty(true);
  };

  const addItem = (item) =>
    edit((prev) =>
      prev.some((r) => r.itemId === item.id)
        ? prev
        : [
            ...prev,
            {
              itemId: item.id,
              itemCode: item.code,
              itemName: item.name,
              itemKind: item.itemKind,
              unit: item.unit,
              salePrice: item.salePrice,
              defaultQty: "1",
              isBundled: false,
              itemRole: "Default",
            },
          ]
    );
  const patch = (itemId, p) => edit((prev) => prev.map((r) => (r.itemId === itemId ? { ...r, ...p } : r)));
  const remove = (itemId) => edit((prev) => prev.filter((r) => r.itemId !== itemId));
  // Reorder within the item's own group (Default kit / Add-ons).
  const move = (itemId, delta) =>
    edit((prev) => {
      const current = prev.find((r) => r.itemId === itemId);
      if (!current) return prev;
      const group = prev.filter((r) => r.itemRole === current.itemRole);
      const neighbour = group[group.indexOf(current) + delta];
      if (!neighbour) return prev;
      const a = prev.indexOf(current);
      const b = prev.indexOf(neighbour);
      const next = [...prev];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });

  // Default kit first, then optional add-ons (stable within each group).
  const defaultRows = rows.filter((r) => r.itemRole !== "AddOn");
  const addOnRows = rows.filter((r) => r.itemRole === "AddOn");
  const orderedRows = [...defaultRows, ...addOnRows];

  const qtyValid = (r) => Number(r.defaultQty) > 0;
  const allValid = rows.every(qtyValid);

  // What the default kit adds to the bill when applied: bundled items are in the fee and
  // add-ons are optional, so neither is counted.
  const chargedTotal = defaultRows
    .filter((r) => !r.isBundled)
    .reduce((sum, r) => sum + (Number(r.defaultQty) || 0) * (Number(r.salePrice) || 0), 0);

  const handleSave = async () => {
    if (!allValid) {
      handleApiError(t("procKit.qtyInvalid"));
      return;
    }
    try {
      await saveKit({
        procedureMasterId,
        items: orderedRows.map((r, index) => ({
          itemId: r.itemId,
          defaultQty: Number(r.defaultQty),
          isBundled: r.isBundled,
          itemRole: r.itemRole,
          displayOrder: index + 1,
        })),
      }).unwrap();
      setDirty(false);
      handleApiSuccess(t("procKit.saved"));
    } catch (error) {
      handleApiError(errorText(error, t("procKit.saveFailed")));
    }
  };

  const handleDiscard = () => {
    setRows(serverRows);
    setDirty(false);
  };

  return (
    <Card className="mt-6 border-2 border-primary pt-0 shadow-lg">
      <CardHeader className="overflow-hidden rounded-t-lg border-b border-gray-300 p-6 px-6">
        <CardTitle className="text-xl">{t("procKit.title")}</CardTitle>
        <CardDescription>{t("procKit.description")}</CardDescription>
        <p className="mt-1 text-xs text-gray-500">{t("procKit.sharedNote")}</p>
      </CardHeader>
      <CardContent className="space-y-4 p-6">
        <ItemSearchPicker excludeIds={rows.map((r) => r.itemId)} onSelect={addItem} />

        {isLoading ? (
          <p className="text-sm text-gray-400">{t("procKit.loading")}</p>
        ) : rows.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gray-200 p-6 text-center text-sm text-gray-400">
            {t("procKit.empty")}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
                  <th className="px-3 py-2 text-start font-medium">{t("procKit.cols.item")}</th>
                  <th className="px-3 py-2 text-start font-medium">{t("procKit.cols.defaultQty")}</th>
                  <th className="px-3 py-2 text-end font-medium">{t("procKit.cols.price")}</th>
                  <th className="px-3 py-2 text-start font-medium">{t("procKit.cols.role")}</th>
                  <th className="px-3 py-2 text-start font-medium">{t("procKit.cols.bundled")}</th>
                  <th className="px-3 py-2 text-end font-medium">{t("procKit.cols.order")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orderedRows.map((r) => {
                  const isAddOn = r.itemRole === "AddOn";
                  const group = isAddOn ? addOnRows : defaultRows;
                  const groupIndex = group.indexOf(r);
                  return (
                    <React.Fragment key={r.itemId}>
                      {groupIndex === 0 && (
                        <tr className="bg-gray-50/70">
                          <td
                            colSpan={6}
                            className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500"
                          >
                            {isAddOn ? t("procKit.group.addOn") : t("procKit.group.default")}
                            <span className="ms-2 font-normal normal-case tracking-normal text-gray-400">
                              {isAddOn ? t("procKit.group.addOnHint") : t("procKit.group.defaultHint")}
                            </span>
                          </td>
                        </tr>
                      )}
                  <tr>
                    <td className="px-3 py-2.5">
                      <span className="flex flex-wrap items-center gap-1.5 text-gray-800">
                        {r.itemName}
                        {r.itemKind && (
                          <span
                            className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${kindStyle(
                              r.itemKind
                            )}`}
                          >
                            {tBill(`itemsUsed.kind.${r.itemKind}`, { defaultValue: r.itemKind })}
                          </span>
                        )}
                      </span>
                      <span className="block text-[11px] text-gray-500">
                        {r.itemCode && <bdi>{r.itemCode}</bdi>}
                        {r.unit ? <> · {r.unit}</> : null}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={r.defaultQty}
                        onChange={(e) => patch(r.itemId, { defaultQty: e.target.value })}
                        aria-label={t("procKit.cols.defaultQty")}
                        className={`w-24 rounded-md border p-1.5 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-[#446986]/10 ${
                          qtyValid(r) ? "border-gray-200 focus:border-[#446986]" : "border-red-300"
                        }`}
                      />
                    </td>
                    <td className="px-3 py-2.5 text-end">
                      {Number(r.salePrice) > 0 ? (
                        <bdi>{formatMoney(r.salePrice)}</bdi>
                      ) : (
                        <span className="text-amber-700">{t("procKit.notPriced")}</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <select
                        value={r.itemRole}
                        onChange={(e) => patch(r.itemId, { itemRole: e.target.value })}
                        aria-label={t("procKit.cols.role")}
                        className="rounded-md border border-gray-200 bg-white p-1.5 text-xs text-gray-700 outline-none focus:border-[#446986]"
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {t(`procKit.role.${role}`)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2.5">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-700">
                        <input
                          type="checkbox"
                          checked={r.isBundled}
                          onChange={(e) => patch(r.itemId, { isBundled: e.target.checked })}
                          className="h-4 w-4 accent-[#ED1B24]"
                        />
                        {t("procKit.bundledToggle")}
                      </label>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-end gap-0.5">
                        <button
                          type="button"
                          disabled={groupIndex === 0}
                          onClick={() => move(r.itemId, -1)}
                          title={t("procKit.moveUp")}
                          aria-label={t("procKit.moveUp")}
                          className="rounded p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                        >
                          <FiArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={groupIndex === group.length - 1}
                          onClick={() => move(r.itemId, 1)}
                          title={t("procKit.moveDown")}
                          aria-label={t("procKit.moveDown")}
                          className="rounded p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                        >
                          <FiArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(r.itemId)}
                          title={t("procKit.remove")}
                          aria-label={t("procKit.remove")}
                          className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <p className="text-xs text-gray-500">
            {t("procKit.estimated")} <bdi className="font-semibold text-gray-700">{formatMoney(chargedTotal)}</bdi>
            <span className="block text-[11px] text-gray-400">{t("procKit.estimatedHint")}</span>
          </p>
          <div className="flex items-center gap-2">
            {dirty && (
              <Button type="button" variant="outline" disabled={saving} onClick={handleDiscard}>
                {t("procKit.discard")}
              </Button>
            )}
            <Button type="button" variant="danger" disabled={!dirty || saving || !allValid} onClick={handleSave}>
              {saving ? t("procKit.saving") : t("procKit.save")}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
