"use client";

import React, { useMemo, useRef, useState } from "react";
import { FiDownload, FiUpload, FiSearch } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { useGetLabTestMasterQuery, useBulkUpdateLabPricingMutation } from "@/features/api/labMasterApi";
import {
  useGetRadiologyStudyMasterQuery,
  useBulkUpdateRadiologyPricingMutation,
} from "@/features/api/radiologyApi";
import {
  useGetProcedurePricingQuery,
  useBulkUpdateProcedurePricingMutation,
} from "@/features/api/procedureBillingApi";

// Chargemaster (CDM) maintenance for the diagnostic departments and procedures. A real
// CDM row carries a charge code, description, CPT/HCPCS code and charge amount
// per department; this is the one place billing maintains them in bulk (inline
// edit, set/adjust-by-% on a selection, CSV import/export for loading a tariff
// sheet) instead of opening 800+ test records one at a time. Saving also
// re-syncs any linked invoice chargemaster row (SubServiceMaster).
const PAGE_SIZE = 50;
const CPT_PATTERN = /^[A-Za-z0-9]{5}$/;

const TABS = {
  lab: { label: "Laboratory", groupLabel: "Category", noun: "test" }, // English: CSV export header only; UI uses t("pricing.*")
  rad: { label: "Radiology", groupLabel: "Modality", noun: "study" },
  proc: { label: "Procedures", groupLabel: "Category", noun: "procedure" },
};
const CSV_FILE_NAMES = { lab: "lab-pricing.csv", rad: "radiology-pricing.csv", proc: "procedure-pricing.csv" };
const UNCATEGORISED = "Uncategorised"; // state/filter value; displayed via t("pricing.uncategorised")

const inputClass =
  "w-full rounded-md border border-gray-200 bg-white px-2 py-1 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-1 focus:ring-[#446986]/20";

// Return an error code (translated at render via t(`pricing.errors.${code}`)) or null.
const priceError = (raw) => {
  if (raw === "" || raw == null) return null;
  const n = Number(raw);
  if (Number.isNaN(n) || n < 0) return "invalidPrice";
  if (Math.round(n * 100) / 100 !== n) return "maxDecimals";
  if (n > 9999999.99) return "tooLarge";
  return null;
};
const cptError = (raw) => (!raw || CPT_PATTERN.test(raw.trim()) ? null : "invalidCpt");

const csvEscape = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// Minimal RFC-4180-style parser (quoted fields, doubled quotes) — enough for a
// tariff sheet exported from Excel.
const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
};

export default function DiagnosticPricingPage() {
  const t = useT("lab");
  const [tab, setTab] = useState("lab");
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("");
  const [unpricedOnly, setUnpricedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [edits, setEdits] = useState({}); // id -> { price: string, cpt: string }
  const [selected, setSelected] = useState(new Set());
  const [bulkValue, setBulkValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [importNote, setImportNote] = useState(null);
  const fileRef = useRef(null);

  const { data: labResp, refetch: refetchLab } = useGetLabTestMasterQuery({ pageSize: 1000 });
  const { data: radResp, refetch: refetchRad } = useGetRadiologyStudyMasterQuery({ pageSize: 1000 });
  const [bulkLab] = useBulkUpdateLabPricingMutation();
  const [bulkRad] = useBulkUpdateRadiologyPricingMutation();
  const { data: procResp, refetch: refetchProc } = useGetProcedurePricingQuery({});
  const [bulkProc] = useBulkUpdateProcedurePricingMutation();

  const rows = useMemo(() => {
    if (tab === "lab") {
      return (labResp?.data ?? []).map((x) => ({
        id: x.id,
        code: x.code,
        name: x.name,
        group: x.categoryName || UNCATEGORISED,
        price: x.price,
        cpt: x.cptCode || "",
      }));
    }
    if (tab === "proc") {
      return (procResp?.data ?? []).map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        group: p.category || UNCATEGORISED,
        price: p.price,
        cpt: p.cptCode || "",
      }));
    }
    return (radResp?.data ?? []).map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      group: s.modality || "-",
      price: s.price,
      cpt: s.cptCode || "",
    }));
  }, [tab, labResp, radResp, procResp]);

  const groupText = (g) => (g === UNCATEGORISED ? t("pricing.uncategorised") : g);

  const groups = useMemo(() => Array.from(new Set(rows.map((r) => r.group))).sort(), [rows]);

  // The value currently shown for a row = pending edit if any, else saved value.
  const view = (r) => {
    const e = edits[r.id];
    return {
      price: e ? e.price : r.price == null ? "" : String(r.price),
      cpt: e ? e.cpt : r.cpt,
    };
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (group && r.group !== group) return false;
      if (unpricedOnly && r.price != null && !edits[r.id]) return false;
      if (!q) return true;
      return (
        r.code?.toLowerCase().includes(q) || r.name?.toLowerCase().includes(q) || r.cpt?.toLowerCase().includes(q)
      );
    });
  }, [rows, search, group, unpricedOnly, edits]);

  const pricedCount = rows.filter((r) => r.price != null).length;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const dirtyIds = Object.keys(edits).filter((id) => rows.some((r) => r.id === id));
  const hasErrors = dirtyIds.some((id) => priceError(edits[id].price) || cptError(edits[id].cpt));

  const setEdit = (r, patch) =>
    setEdits((prev) => {
      const cur = prev[r.id] ?? { price: r.price == null ? "" : String(r.price), cpt: r.cpt };
      const next = { ...cur, ...patch };
      const same = next.price === (r.price == null ? "" : String(r.price)) && next.cpt === r.cpt;
      const copy = { ...prev };
      if (same) delete copy[r.id];
      else copy[r.id] = next;
      return copy;
    });

  const switchTab = (key) => {
    setTab(key);
    setSearch("");
    setGroup("");
    setUnpricedOnly(false);
    setPage(1);
    setSelected(new Set());
    setImportNote(null);
  };

  const toggleSelect = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const allFilteredSelected = filtered.length > 0 && filtered.every((r) => selected.has(r.id));
  const toggleAllFiltered = () =>
    setSelected(allFilteredSelected ? new Set() : new Set(filtered.map((r) => r.id)));

  const applyBulk = (mode) => {
    const n = Number(bulkValue);
    if (bulkValue === "" || Number.isNaN(n)) return handleApiError(t("pricing.errors.enterNumber"));
    if (mode === "set" && n < 0) return handleApiError(t("pricing.errors.negativePrice"));
    if (mode === "pct" && n <= -100) return handleApiError(t("pricing.errors.decreaseTooLarge"));
    let skipped = 0;
    selected.forEach((id) => {
      const r = rows.find((x) => x.id === id);
      if (!r) return;
      const current = view(r).price;
      if (mode === "pct" && (current === "" || Number.isNaN(Number(current)))) {
        skipped++; // can't adjust a price that isn't set yet
        return;
      }
      const value = mode === "set" ? n : Number(current) * (1 + n / 100);
      setEdit(r, { price: (Math.round(value * 100) / 100).toString() });
    });
    if (skipped) handleApiError(t("pricing.errors.skippedUnpriced", { n: skipped }));
  };

  const handleSave = async () => {
    if (dirtyIds.length === 0 || hasErrors) return;
    setSaving(true);
    try {
      const items = dirtyIds.map((id) => ({
        id,
        price: edits[id].price === "" ? null : Number(edits[id].price),
        cptCode: edits[id].cpt.trim() || null,
      }));
      const mutate = { lab: bulkLab, rad: bulkRad, proc: bulkProc }[tab];
      const res = await mutate({ items }).unwrap();
      const d = res?.data ?? res;
      setEdits((prev) => {
        const next = { ...prev };
        dirtyIds.forEach((id) => delete next[id]); // keep the other tab's unsaved edits
        return next;
      });
      setSelected(new Set());
      await { lab: refetchLab, rad: refetchRad, proc: refetchProc }[tab]();
      handleApiSuccess(
        d?.chargemasterSynced
          ? t("pricing.savedSynced", { n: d?.updated ?? items.length, synced: d.chargemasterSynced })
          : t("pricing.saved", { n: d?.updated ?? items.length })
      );
    } catch (error) {
      handleApiError(error?.data || error, t("pricing.errors.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const header = ["Code", "Description", TABS[tab].groupLabel, "CPT/HCPCS", "Price"];
    const lines = [header.map(csvEscape).join(",")].concat(
      filtered.map((r) => {
        const v = view(r);
        return [r.code, r.name, r.group, v.cpt, v.price].map(csvEscape).join(",");
      })
    );
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = CSV_FILE_NAMES[tab];
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const parsed = parseCsv(await file.text());
    if (parsed.length < 2) return handleApiError(t("pricing.errors.noRows"));
    const header = parsed[0].map((h) => h.trim().toLowerCase());
    const col = (names) => header.findIndex((h) => names.includes(h));
    const iCode = col(["code", "charge code", "test code"]);
    const iPrice = col(["price", "charge", "amount", "charge amount"]);
    const iCpt = col(["cpt", "cpt/hcpcs", "cpt code", "hcpcs"]);
    if (iCode < 0 || (iPrice < 0 && iCpt < 0)) {
      return handleApiError(t("pricing.errors.csvColumns"));
    }

    const byCode = new Map();
    rows.forEach((r) => {
      const k = (r.code || "").trim().toLowerCase();
      if (!byCode.has(k)) byCode.set(k, []);
      byCode.get(k).push(r);
    });

    let matched = 0;
    const unmatched = [];
    const invalid = [];
    const nextEdits = {};
    parsed.slice(1).forEach((cells, idx) => {
      const code = (cells[iCode] || "").trim();
      if (!code) return;
      const targets = byCode.get(code.toLowerCase());
      if (!targets) return unmatched.push(code);
      const priceRaw = iPrice >= 0 ? (cells[iPrice] || "").replace(/,/g, "").trim() : null;
      const cptRaw = iCpt >= 0 ? (cells[iCpt] || "").trim().toUpperCase() : null;
      if ((priceRaw && priceError(priceRaw)) || (cptRaw && cptError(cptRaw))) {
        return invalid.push({ row: idx + 2, code });
      }
      targets.forEach((r) => {
        const cur = view(r);
        const next = {
          price: priceRaw !== null && priceRaw !== "" ? priceRaw : cur.price,
          cpt: cptRaw !== null && cptRaw !== "" ? cptRaw : cur.cpt,
        };
        const same = next.price === (r.price == null ? "" : String(r.price)) && next.cpt === r.cpt;
        if (!same) nextEdits[r.id] = next;
      });
      matched++;
    });

    setEdits((prev) => ({ ...prev, ...nextEdits }));
    setImportNote({ matched, changed: Object.keys(nextEdits).length, unmatched, invalid });
  };

  const colCount = 6;

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 pt-4 w-full">
      <div className="mb-4">
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("pricing.title")}</h1>
        <p className="text-xs text-gray-500 mt-1">
          {t("pricing.subtitleAll")}
        </p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-gray-100 px-4 pt-3">
          {Object.keys(TABS).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => switchTab(key)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
                tab === key ? "border-[#446986] text-[#446986]" : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {t(`pricing.tabs.${key}`)}
            </button>
          ))}
          <span className="ms-auto pb-2 text-xs text-gray-500">
            {t("pricing.pricedOf", { priced: pricedCount, total: rows.length })}
          </span>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 px-4 py-3">
          <div className="relative flex-1 min-w-[200px]">
            <FiSearch className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              className={`${inputClass} ps-9 py-2`}
              placeholder={t(`pricing.searchPlaceholder.${tab}`)}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            className={`${inputClass} w-auto py-2`}
            value={group}
            onChange={(e) => {
              setGroup(e.target.value);
              setPage(1);
            }}
          >
            <option value="">{t(`pricing.allGroups.${tab}`)}</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {groupText(g)}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={unpricedOnly}
              onChange={(e) => {
                setUnpricedOnly(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 accent-[#446986]"
            />
            {t("pricing.unpricedOnly")}
          </label>
          <Button type="button" variant="outline" size="sm" onClick={handleExport}>
            <FiDownload className="w-4 h-4" /> {t("pricing.exportCsv")}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <FiUpload className="w-4 h-4" /> {t("pricing.importCsv")}
          </Button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleImport} />
        </div>

        {/* Import result */}
        {importNote && (
          <div className="mx-4 mb-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">
            {t("pricing.import.summary", { matched: importNote.matched, changed: importNote.changed })}
            {importNote.unmatched.length > 0 && (
              <div className="mt-1">
                {t("pricing.import.notFound", { n: importNote.unmatched.length })}{" "}
                <bdi>{importNote.unmatched.slice(0, 8).join(", ")}</bdi>
                {importNote.unmatched.length > 8 && "…"}
              </div>
            )}
            {importNote.invalid.length > 0 && (
              <div className="mt-1 text-red-700">
                {t("pricing.import.invalidAt")}{" "}
                {importNote.invalid.slice(0, 6).map((x, i) => (
                  <React.Fragment key={`${x.row}-${x.code}`}>
                    {i > 0 && ", "}
                    {t("pricing.import.row")} <bdi>{x.row}</bdi> (<bdi>{x.code}</bdi>)
                  </React.Fragment>
                ))}
                {importNote.invalid.length > 6 && "…"}
              </div>
            )}
          </div>
        )}

        {/* Bulk bar */}
        {selected.size > 0 && (
          <div className="mx-4 mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-[#446986]/30 bg-[#446986]/5 px-3 py-2">
            <span className="text-sm font-medium text-gray-700">{t("pricing.selectedCount", { n: selected.size })}</span>
            <input
              type="number"
              step="0.01"
              className={`${inputClass} w-32`}
              placeholder={t("pricing.amountPlaceholder")}
              value={bulkValue}
              onChange={(e) => setBulkValue(e.target.value)}
            />
            <Button type="button" size="sm" variant="outline" onClick={() => applyBulk("set")}>
              {t("pricing.setPrice")}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => applyBulk("pct")}>
              {t("pricing.changeByPercent")}
            </Button>
            <button type="button" className="ms-auto text-xs text-gray-500 hover:text-gray-700" onClick={() => setSelected(new Set())}>
              {t("pricing.clearSelection")}
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#446986] text-start text-xs font-semibold uppercase tracking-wide text-white">
                <th className="px-4 py-2.5 w-10">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleAllFiltered}
                    title={t("pricing.selectAllFiltered", { n: filtered.length })}
                    className="h-4 w-4 accent-white"
                  />
                </th>
                <th className="px-3 py-2.5">{t("pricing.columns.code")}</th>
                <th className="px-3 py-2.5">{t("pricing.columns.description")}</th>
                <th className="px-3 py-2.5">{t(`pricing.groupLabel.${tab}`)}</th>
                <th className="px-3 py-2.5 w-36">{t("pricing.columns.cpt")}</th>
                <th className="px-3 py-2.5 w-40">{t("pricing.columns.price")}</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={colCount} className="px-4 py-10 text-center text-sm text-gray-400">
                    {t(`pricing.empty.${tab}`)}
                  </td>
                </tr>
              ) : (
                pageRows.map((r) => {
                  const v = view(r);
                  const dirty = Boolean(edits[r.id]);
                  const pErr = priceError(v.price);
                  const cErr = cptError(v.cpt);
                  const unpriced = r.price == null && !dirty;
                  return (
                    <tr key={r.id} className={`border-b border-gray-50 ${dirty ? "bg-amber-50/60" : ""}`}>
                      <td className="px-4 py-2">
                        <input
                          type="checkbox"
                          checked={selected.has(r.id)}
                          onChange={() => toggleSelect(r.id)}
                          className="h-4 w-4 accent-[#446986]"
                        />
                      </td>
                      <td className="px-3 py-2 font-mono text-xs text-blue-700">
                        <bdi>{r.code}</bdi>
                      </td>
                      <td className="px-3 py-2 text-gray-800">
                        {r.name}
                        {unpriced && <span className="ms-2 text-[10px] font-medium text-amber-600">{t("pricing.unpriced")}</span>}
                      </td>
                      <td className="px-3 py-2 text-xs text-gray-500">{groupText(r.group)}</td>
                      <td className="px-3 py-2">
                        <input
                          className={`${inputClass} ${cErr ? "border-red-400" : ""}`}
                          value={v.cpt}
                          maxLength={5}
                          placeholder="—"
                          onChange={(e) => setEdit(r, { cpt: e.target.value.toUpperCase() })}
                        />
                        {cErr && <p className="mt-0.5 text-[10px] text-red-600">{t(`pricing.errors.${cErr}`)}</p>}
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          className={`${inputClass} ${pErr ? "border-red-400" : ""}`}
                          value={v.price}
                          placeholder="—"
                          onChange={(e) => setEdit(r, { price: e.target.value })}
                        />
                        {pErr && <p className="mt-0.5 text-[10px] text-red-600">{t(`pricing.errors.${pErr}`)}</p>}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer: pagination + save */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage(safePage - 1)}
              className="rounded border border-gray-200 px-2 py-1 disabled:opacity-40"
            >
              {t("common.previous")}
            </button>
            <span>
              {t("pricing.pageOf", { page: safePage, pages: pageCount })} ·{" "}
              {t(`pricing.itemCount.${tab}`, { count: filtered.length })}
            </span>
            <button
              type="button"
              disabled={safePage >= pageCount}
              onClick={() => setPage(safePage + 1)}
              className="rounded border border-gray-200 px-2 py-1 disabled:opacity-40"
            >
              {t("common.next")}
            </button>
          </div>
          <div className="flex items-center gap-3">
            {dirtyIds.length > 0 && (
              <>
                <span className="text-xs text-amber-700">{t("pricing.unsaved", { count: dirtyIds.length })}</span>
                <button
                  type="button"
                  className="text-xs text-gray-500 hover:text-gray-700"
                  onClick={() =>
                    setEdits((prev) => {
                      const next = { ...prev };
                      dirtyIds.forEach((id) => delete next[id]);
                      return next;
                    })
                  }
                >
                  {t("pricing.discard")}
                </button>
              </>
            )}
            <Button type="button" variant="danger" disabled={dirtyIds.length === 0 || hasErrors || saving} onClick={handleSave}>
              {saving ? t("common.saving") : t("pricing.saveChanges")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
