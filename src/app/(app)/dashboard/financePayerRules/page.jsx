"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  useReceivablePayerRulesQuery,
  usePayerTypesQuery,
  useCreateReceivablePayerRuleMutation,
  useUpdateReceivablePayerRuleMutation,
  useDeleteReceivablePayerRuleMutation,
} from "@/features/api/financeReceivableApi";
import { useAccountsQuery } from "@/features/api/financeAccountApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// What each payer class means for collections, so whoever configures this isn't guessing from a
// bare enum value. The enum value itself (SelfPay / Insurance / Corporate) is what the API stores;
// only the displayed label and help are translated, keyed by keySlug(value). `t` = useT("finance").
const describeType = (type, t) => {
  const slug = keySlug(type);
  return {
    label: t(`financePayerRules.payerType.${slug}.label`, { defaultValue: type }),
    help: t(`financePayerRules.payerType.${slug}.help`, { defaultValue: "" }),
  };
};

const EMPTY_FORM = {
  payerType: "",
  payerName: "",
  receivableAccountId: "",
  creditTermDays: 0,
  isDefaultFallback: false,
};

// Decides which receivable control account an invoice lands in, and how long that payer has to pay.
//
// Both live on one row because they are the same business fact — an insurer sits in its own control
// account *and* pays on 60-day terms — and an aging report is misleading if the two drift apart.
// Credit terms are what the AR aging buckets key off: they measure days past due, so with 0-day
// terms everything reads as overdue the moment it is raised.
const FinancePayerRulesPage = () => {
  const t = useT("finance");
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const { data: rulesResponse, isLoading } = useReceivablePayerRulesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const { data: typesResponse } = usePayerTypesQuery();
  const { data: accountsResponse } = useAccountsQuery();
  const [createRule, { isLoading: isCreating }] = useCreateReceivablePayerRuleMutation();
  const [updateRule, { isLoading: isUpdating }] = useUpdateReceivablePayerRuleMutation();
  const [deleteRule] = useDeleteReceivablePayerRuleMutation();

  const rules = useMemo(() => rulesResponse?.data ?? [], [rulesResponse]);
  const payerTypes = useMemo(() => typesResponse?.data ?? [], [typesResponse]);
  const accountOptions = useMemo(
    () =>
      (accountsResponse?.data ?? [])
        .filter((a) => a.isActive)
        .map((a) => ({ value: a.id, label: `${a.code} - ${a.name}` })),
    [accountsResponse],
  );

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const startCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  };

  const startEdit = (rule) => {
    setForm({
      payerType: rule.payerType,
      payerName: rule.payerName ?? "",
      receivableAccountId: rule.receivableAccountId,
      creditTermDays: rule.creditTermDays,
      isDefaultFallback: rule.isDefaultFallback,
    });
    setEditingId(rule.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.payerType) return handleApiError(t("financePayerRules.messages.choosePayerType"));
    if (!form.receivableAccountId) return handleApiError(t("financePayerRules.messages.chooseAccount"));

    const payload = {
      payerType: form.payerType,
      payerName: form.payerName.trim() || null,
      receivableAccountId: form.receivableAccountId,
      creditTermDays: Number(form.creditTermDays) || 0,
      isDefaultFallback: form.isDefaultFallback,
      isActive: true,
    };

    const result = editingId ? await updateRule({ id: editingId, ...payload }) : await createRule(payload);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);

    handleApiSuccess(editingId ? t("financePayerRules.messages.updated") : t("financePayerRules.messages.created"));
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleDelete = async (rule) => {
    const confirmed = await Swal.fire({
      title: t("financePayerRules.delete.title", { type: describeType(rule.payerType, t).label }),
      text: t("financePayerRules.delete.text"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("common.delete"),
      cancelButtonText: t("common.cancel"),
    });
    if (!confirmed.isConfirmed) return;

    const result = await deleteRule(rule.id);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financePayerRules.messages.deleted"));
  };

  const hasFallback = rules.some((r) => r.isDefaultFallback);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between mb-3 flex-wrap">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financePayerRules.list.title")}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t("financePayerRules.list.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="primary" onClick={startCreate}>
            <FiPlus className="w-5 h-5" /> {t("financePayerRules.list.newRule")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard/financeReceivables`)}>
            {t("financePayerRules.list.receivables")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financePayerRules.list.exit")}
          </Button>
        </div>
      </div>

      {!isLoading && !hasFallback && rules.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-md p-3 mb-3 max-w-4xl">
          {t("financePayerRules.list.noDefaultWarning")}
        </div>
      )}

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-md p-4 mb-4 max-w-4xl">
          <div className="text-sm font-semibold text-gray-700 mb-3">
            {editingId ? t("financePayerRules.form.editTitle") : t("financePayerRules.form.newTitle")}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-gray-600">
              {t("financePayerRules.form.payerType")}
              <select
                value={form.payerType}
                onChange={(e) => setField("payerType", e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">{t("financePayerRules.form.select")}</option>
                {payerTypes.map((type) => (
                  <option key={type} value={type}>{describeType(type, t).label}</option>
                ))}
              </select>
              {form.payerType && (
                <span className="text-xs text-gray-400">{describeType(form.payerType, t).help}</span>
              )}
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-gray-600">
              {t("financePayerRules.form.label")}
              <input
                type="text"
                value={form.payerName}
                onChange={(e) => setField("payerName", e.target.value)}
                placeholder={t("financePayerRules.form.labelPlaceholder")}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              />
              <span className="text-xs text-gray-400">{t("financePayerRules.form.labelHelp")}</span>
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-gray-600">
              {t("financePayerRules.form.controlAccount")}
              <select
                value={form.receivableAccountId}
                onChange={(e) => setField("receivableAccountId", e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">{t("financePayerRules.form.selectAccount")}</option>
                {accountOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <span className="text-xs text-gray-400">
                {t("financePayerRules.form.controlAccountHelp")}
              </span>
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-gray-600">
              {t("financePayerRules.form.creditTerms")}
              <input
                type="number"
                min="0"
                value={form.creditTermDays}
                onChange={(e) => setField("creditTermDays", e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              />
              <span className="text-xs text-gray-400">
                {t("financePayerRules.form.creditTermsHelp")}
              </span>
            </label>
          </div>

          <label className="flex items-start gap-2 text-sm text-gray-600 mt-4">
            <input
              type="checkbox"
              checked={form.isDefaultFallback}
              onChange={(e) => setField("isDefaultFallback", e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-[var(--primary)]"
            />
            <span>
              {t("financePayerRules.form.useAsDefault")}
              <span className="block text-xs text-gray-400">
                {t("financePayerRules.form.useAsDefaultHelp")}
              </span>
            </span>
          </label>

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

      <div className="bg-white border border-gray-200 rounded-md max-w-4xl">
        {isLoading ? (
          <div className="py-10 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : rules.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-400">
            {t("financePayerRules.list.empty")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600">
                  <th className="p-2.5 text-start">{t("financePayerRules.columns.payer")}</th>
                  <th className="p-2.5 text-start">{t("financePayerRules.columns.controlAccount")}</th>
                  <th className="p-2.5 text-end">{t("financePayerRules.columns.terms")}</th>
                  <th className="p-2.5 text-center">{t("financePayerRules.columns.default")}</th>
                  <th className="p-2.5 text-end">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule.id} className="border-t border-gray-100">
                    <td className="p-2.5">
                      <div className="font-medium text-gray-800">{describeType(rule.payerType, t).label}</div>
                      {rule.payerName && <div className="text-xs text-gray-500">{rule.payerName}</div>}
                      {rule.payerExternalId && (
                        <div className="text-[11px] text-gray-400">{t("financePayerRules.columns.specificPayer")}</div>
                      )}
                    </td>
                    <td className="p-2.5 text-gray-700"><bdi>{rule.accountCode}</bdi> - {rule.accountName}</td>
                    <td className="p-2.5 text-end tabular-nums">
                      {rule.creditTermDays === 0 ? (
                        <span className="text-gray-500">{t("financePayerRules.columns.dueOnIssue")}</span>
                      ) : (
                        <bdi>{t("financePayerRules.columns.days", { count: rule.creditTermDays })}</bdi>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {rule.isDefaultFallback && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          {t("financePayerRules.columns.default")}
                        </span>
                      )}
                    </td>
                    <td className="p-2.5 text-end whitespace-nowrap">
                      <Button variant="outline" size="sm" onClick={() => startEdit(rule)}>{t("common.edit")}</Button>
                      <Button variant="danger" size="sm" className="ms-2" onClick={() => handleDelete(rule)} title={t("common.delete")} aria-label={t("common.delete")}>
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
    </div>
  );
};

export default FinancePayerRulesPage;
