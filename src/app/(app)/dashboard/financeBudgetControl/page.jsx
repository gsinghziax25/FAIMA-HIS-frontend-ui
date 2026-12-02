"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiPlus, FiTrash2, FiAlertTriangle } from "react-icons/fi";
import Swal from "sweetalert2";
import {
  useBudgetControlRulesQuery,
  useCreateBudgetControlRuleMutation,
  useUpdateBudgetControlRuleMutation,
  useDeleteBudgetControlRuleMutation,
  useBudgetOverridesQuery,
  useBudgetsQuery,
} from "@/features/api/financeBudgetApi";
import { useAccountsQuery } from "@/features/api/financeAccountApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    numberingSystem: "latn",
  });

// Mode / basis values are sent to the API and stay English; labels + help text come from the dictionary.
const MODE_STYLE = {
  Warn: "bg-amber-50 text-amber-700",
  Block: "bg-red-50 text-red-700",
};

const MODES = Object.keys(MODE_STYLE);
const BASES = ["Annual", "Cumulative"];

const EMPTY_FORM = { accountId: "", mode: "Warn", basis: "Annual", tolerancePercent: 0 };

// Budget control setup. Deliberately opt-in per account and shown alongside the resulting override
// log, because the two only make sense together: a rule's whole purpose is what it lets through or
// stops, and someone reviewing the setup wants to see the consequences on the same screen.
const FinanceBudgetControlPage = () => {
  const t = useT("finance");
  const fmt = useLocaleFormat();
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const { data: rulesResponse, isLoading } = useBudgetControlRulesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: overridesResponse } = useBudgetOverridesQuery({}, { refetchOnMountOrArgChange: true });
  const { data: accountsResponse } = useAccountsQuery();
  const { data: budgetsResponse } = useBudgetsQuery();
  const [createRule, { isLoading: isCreating }] = useCreateBudgetControlRuleMutation();
  const [updateRule, { isLoading: isUpdating }] = useUpdateBudgetControlRuleMutation();
  const [deleteRule] = useDeleteBudgetControlRuleMutation();

  const rules = useMemo(() => rulesResponse?.data ?? [], [rulesResponse]);
  const overrides = useMemo(() => overridesResponse?.data ?? [], [overridesResponse]);
  const accountOptions = useMemo(
    () =>
      (accountsResponse?.data ?? [])
        .filter((a) => a.isActive)
        .map((a) => ({ value: a.id, label: `${a.code} - ${a.name}` })),
    [accountsResponse],
  );

  const modeLabel = (m) => t(`financeBudgetControl.mode.${keySlug(m)}.label`, { defaultValue: m });
  const modeHelp = (m) => t(`financeBudgetControl.mode.${keySlug(m)}.help`, { defaultValue: "" });
  const basisLabel = (b) => t(`financeBudgetControl.basis.${keySlug(b)}.label`, { defaultValue: b });
  const basisHelp = (b) => t(`financeBudgetControl.basis.${keySlug(b)}.help`, { defaultValue: "" });

  // A rule against an account with no approved budget does nothing at all — worth saying so on the
  // row rather than letting someone believe they've locked spending down when they haven't.
  const approvedBudgetAccountIds = useMemo(
    () => new Set((budgetsResponse?.data ?? []).filter((b) => b.status === "Approved").map((b) => b.accountId)),
    [budgetsResponse],
  );

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const startCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  };

  const startEdit = (rule) => {
    setForm({
      accountId: rule.accountId,
      mode: rule.mode,
      basis: rule.basis,
      tolerancePercent: rule.tolerancePercent,
    });
    setEditingId(rule.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.accountId) return handleApiError(t("financeBudgetControl.messages.chooseAccount"));

    const payload = {
      accountId: form.accountId,
      mode: form.mode,
      basis: form.basis,
      tolerancePercent: Number(form.tolerancePercent) || 0,
      isActive: true,
    };

    const result = editingId ? await updateRule({ id: editingId, ...payload }) : await createRule(payload);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);

    handleApiSuccess(
      editingId ? t("financeBudgetControl.messages.updated") : t("financeBudgetControl.messages.created"),
    );
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleDelete = async (rule) => {
    const confirmed = await Swal.fire({
      title: t("financeBudgetControl.confirmDelete.title", { code: rule.accountCode }),
      text: t("financeBudgetControl.confirmDelete.text"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("financeBudgetControl.confirmDelete.confirm"),
      cancelButtonText: t("common.cancel"),
    });
    if (!confirmed.isConfirmed) return;

    const result = await deleteRule(rule.id);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeBudgetControl.messages.removed"));
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between mb-3 flex-wrap">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeBudgetControl.title")}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t("financeBudgetControl.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="primary" onClick={startCreate}>
            <FiPlus className="w-5 h-5" /> {t("financeBudgetControl.newRule")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard/financeBudgets`)}>
            {t("financeBudgetControl.budgets")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeBudgetControl.exit")}
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-md p-4 mb-4 max-w-4xl">
          <div className="text-sm font-semibold text-gray-700 mb-3">
            {editingId ? t("financeBudgetControl.form.editTitle") : t("financeBudgetControl.form.newTitle")}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-gray-600 md:col-span-2">
              {t("financeBudgetControl.form.account")}
              <select
                value={form.accountId}
                onChange={(e) => setField("accountId", e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">{t("financeBudgetControl.form.selectAccount")}</option>
                {accountOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {form.accountId && !approvedBudgetAccountIds.has(form.accountId) && (
                <span className="text-xs text-amber-700">
                  {t("financeBudgetControl.form.noApprovedBudgetWarning")}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-gray-600">
              {t("financeBudgetControl.form.whenOverBudget")}
              <select
                value={form.mode}
                onChange={(e) => setField("mode", e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              >
                {MODES.map((m) => (
                  <option key={m} value={m}>{modeLabel(m)}</option>
                ))}
              </select>
              <span className="text-xs text-gray-400">{modeHelp(form.mode)}</span>
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-gray-600">
              {t("financeBudgetControl.form.measuredOver")}
              <select
                value={form.basis}
                onChange={(e) => setField("basis", e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              >
                {BASES.map((b) => (
                  <option key={b} value={b}>{basisLabel(b)}</option>
                ))}
              </select>
              <span className="text-xs text-gray-400">{basisHelp(form.basis)}</span>
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-gray-600">
              {t("financeBudgetControl.form.tolerance")}
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.tolerancePercent}
                onChange={(e) => setField("tolerancePercent", e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              />
              <span className="text-xs text-gray-400">
                {t("financeBudgetControl.form.toleranceHelp")}
              </span>
            </label>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <Button variant="primary" onClick={handleSave} disabled={isCreating || isUpdating}>
              {isCreating || isUpdating ? t("common.saving") : t("common.save")}
            </Button>
            <Button variant="outline" onClick={() => { setShowForm(false); setEditingId(null); }}>
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-md max-w-5xl">
        <div className="px-4 py-3 border-b border-gray-200 text-sm font-semibold text-gray-700">{t("financeBudgetControl.rules.title")}</div>
        {isLoading ? (
          <div className="py-10 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : rules.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-400">
            {t("financeBudgetControl.rules.empty")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600">
                  <th className="p-2.5 text-start">{t("financeBudgetControl.rules.columns.account")}</th>
                  <th className="p-2.5 text-center">{t("financeBudgetControl.rules.columns.whenOver")}</th>
                  <th className="p-2.5 text-start">{t("financeBudgetControl.rules.columns.measuredOver")}</th>
                  <th className="p-2.5 text-end">{t("financeBudgetControl.rules.columns.tolerance")}</th>
                  <th className="p-2.5 text-end">{t("financeBudgetControl.rules.columns.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule.id} className="border-t border-gray-100">
                    <td className="p-2.5">
                      <div className="font-medium text-gray-800">{rule.accountCode} - {rule.accountName}</div>
                      {rule.dimensionTypeName && (
                        <div className="text-xs text-gray-500">
                          {t("financeBudgetControl.rules.limitedTo", { dimension: rule.dimensionTypeName })}
                        </div>
                      )}
                      {!approvedBudgetAccountIds.has(rule.accountId) && (
                        <div className="text-xs text-amber-700 flex items-center gap-1 mt-0.5">
                          <FiAlertTriangle className="w-3.5 h-3.5" /> {t("financeBudgetControl.rules.noApprovedBudget")}
                        </div>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${MODE_STYLE[rule.mode] ?? "bg-gray-100 text-gray-600"}`}>
                        {modeLabel(rule.mode)}
                      </span>
                    </td>
                    <td className="p-2.5 text-gray-700">{basisLabel(rule.basis)}</td>
                    <td className="p-2.5 text-end tabular-nums">
                      {Number(rule.tolerancePercent) === 0 ? (
                        <span className="text-gray-500">{t("financeBudgetControl.rules.toleranceNone")}</span>
                      ) : (
                        <bdi>{rule.tolerancePercent}%</bdi>
                      )}
                    </td>
                    <td className="p-2.5 text-end whitespace-nowrap">
                      <Button variant="outline" size="sm" onClick={() => startEdit(rule)}>{t("common.edit")}</Button>
                      <Button
                        variant="danger"
                        size="sm"
                        className="ms-2"
                        onClick={() => handleDelete(rule)}
                        title={t("common.delete")}
                        aria-label={t("common.delete")}
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-md max-w-5xl mt-6">
        <div className="px-4 py-3 border-b border-gray-200">
          <div className="text-sm font-semibold text-gray-700">{t("financeBudgetControl.overrides.title")}</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {t("financeBudgetControl.overrides.subtitle")}
          </div>
        </div>
        {overrides.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-400">{t("financeBudgetControl.overrides.empty")}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600">
                  <th className="p-2.5 text-start">{t("financeBudgetControl.overrides.columns.date")}</th>
                  <th className="p-2.5 text-start">{t("financeBudgetControl.overrides.columns.voucher")}</th>
                  <th className="p-2.5 text-start">{t("financeBudgetControl.overrides.columns.account")}</th>
                  <th className="p-2.5 text-end">{t("financeBudgetControl.overrides.columns.budget")}</th>
                  <th className="p-2.5 text-end">{t("financeBudgetControl.overrides.columns.spentBefore")}</th>
                  <th className="p-2.5 text-end">{t("financeBudgetControl.overrides.columns.thisVoucher")}</th>
                  <th className="p-2.5 text-end">{t("financeBudgetControl.overrides.columns.overBy")}</th>
                </tr>
              </thead>
              <tbody>
                {overrides.map((o) => (
                  <tr key={o.id} className="border-t border-gray-100">
                    <td className="p-2.5 whitespace-nowrap">{fmt.date(o.voucherDate)}</td>
                    <td className="p-2.5">
                      <Link href={`/dashboard/financeVouchers/${o.voucherId}`} className="font-medium text-primary hover:underline">
                        <bdi>{o.voucherNumber}</bdi>
                      </Link>
                    </td>
                    <td className="p-2.5 text-gray-700">{o.accountCode} - {o.accountName}</td>
                    <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(o.budgetAmount)}</bdi></td>
                    <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(o.actualAmount)}</bdi></td>
                    <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(o.voucherAmount)}</bdi></td>
                    <td className="p-2.5 text-end tabular-nums font-semibold text-red-700"><bdi>{formatAmount(o.excessAmount)}</bdi></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinanceBudgetControlPage;
