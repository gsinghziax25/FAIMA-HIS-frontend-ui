"use client";

import React, { useState } from "react";
import { FiSearch } from "react-icons/fi";
import { useSearchBillableItemsQuery } from "@/features/api/itemUsageApi";
import useDebounce from "@/hooks/useDebounce";
import { useT } from "@/lib/i18n/useT";
import { formatMoney } from "@/lib/billing/currency";

// Search-as-you-type picker over `GET api/opd/item-usage/available-items`
// (active, non-deleted items with sale price and available stock). Shared by the
// Items-used panel and the procedure-master Kit editor.
//
// Props: onSelect(item) — item is the raw available-items row
//        { id, code, name, itemKind, unit, salePrice, isBillable, isStockItem, availableQty }
//        contextType? — passed to the endpoint (it may rank/filter by context)
//        excludeIds?  — item ids already chosen (shown disabled with an "added" tag)
//        autoFocus?, className?
const KIND_STYLE = {
  Drug: "border-blue-200 bg-blue-50 text-blue-700",
  Consumable: "border-gray-200 bg-gray-50 text-gray-600",
  Implant: "border-purple-200 bg-purple-50 text-purple-700",
};

export const kindStyle = (kind) => KIND_STYLE[kind] || KIND_STYLE.Consumable;

export default function ItemSearchPicker({ onSelect, contextType, excludeIds = [], autoFocus = false, className = "" }) {
  const t = useT("billing");
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const search = useDebounce(text, 300);

  const { data: resp, isFetching } = useSearchBillableItemsQuery({ search, contextType }, { skip: !open });
  const items = resp?.data ?? (Array.isArray(resp) ? resp : []);

  const pick = (item) => {
    onSelect(item);
    setText("");
    setOpen(false);
  };

  return (
    <div
      className={className}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="relative">
        <FiSearch className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          autoFocus={autoFocus}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={t("itemsUsed.picker.placeholder")}
          aria-label={t("itemsUsed.picker.placeholder")}
          className="w-full rounded-lg border border-gray-200 bg-white p-2.5 ps-9 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10"
        />
      </div>

      {open && (
        <div className="mt-1 max-h-60 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-sm">
          {isFetching && items.length === 0 ? (
            <p className="p-3 text-center text-xs text-gray-400">{t("itemsUsed.picker.searching")}</p>
          ) : items.length === 0 ? (
            <p className="p-3 text-center text-xs text-gray-400">{t("itemsUsed.picker.noResults")}</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {items.map((item) => {
                const added = excludeIds.includes(item.id);
                const priced = Number(item.salePrice) > 0;
                const stock = item.isStockItem === false ? null : Number(item.availableQty ?? 0);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={added}
                      onClick={() => pick(item)}
                      className="flex w-full items-center gap-3 px-3 py-2 text-start hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2 text-sm text-gray-800">
                          <span className="truncate">{item.name}</span>
                          {item.itemKind && (
                            <span
                              className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${kindStyle(
                                item.itemKind
                              )}`}
                            >
                              {t(`itemsUsed.kind.${item.itemKind}`, { defaultValue: item.itemKind })}
                            </span>
                          )}
                          {added && (
                            <span className="rounded-full border border-gray-200 px-1.5 py-0.5 text-[10px] text-gray-500">
                              {t("itemsUsed.picker.added")}
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-gray-500">
                          {item.code && <bdi>{item.code}</bdi>}
                          {item.unit ? <> · {item.unit}</> : null}
                        </span>
                      </span>
                      <span className="shrink-0 text-end text-xs">
                        <span className={`block font-medium ${priced ? "text-gray-700" : "text-amber-700"}`}>
                          {priced ? <bdi>{formatMoney(item.salePrice)}</bdi> : t("itemsUsed.picker.notPriced")}
                        </span>
                        <span
                          className={`block ${stock !== null && stock <= 0 ? "text-red-600" : "text-gray-400"}`}
                        >
                          {stock === null ? (
                            t("itemsUsed.picker.nonStock")
                          ) : (
                            <>
                              {t("itemsUsed.picker.inStock")} <bdi>{stock}</bdi>
                            </>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
