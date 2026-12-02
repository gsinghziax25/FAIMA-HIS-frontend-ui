"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import {
  useSystemAccountsQuery,
  useSystemAccountKeysQuery,
  useSaveSystemAccountMutation,
} from "@/features/api/financePeriodCloseApi";
import { useAccountsQuery } from "@/features/api/financeAccountApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// Human-facing label + why it matters, per key. The API returns raw keys (RETAINED_EARNINGS);
// showing those verbatim would leave the person configuring it guessing what the account is for.
const KEY_INFO = {
  RETAINED_EARNINGS: {
    label: "Retained Earnings",
    help: "Where each fiscal year's net profit or loss is posted when the year is closed.",
  },
};

// Display text is looked up by key slug; the English strings above are the fallback.
const describeKey = (key, t) => {
  const info = KEY_INFO[key] ?? { label: key, help: "" };
  const slug = keySlug(key);
  return {
    label: t(`financeSystemAccounts.keys.${slug}.label`, { defaultValue: info.label }),
    help: t(`financeSystemAccounts.keys.${slug}.help`, { defaultValue: info.help }),
  };
};

const FinanceSystemAccountsPage = () => {
  const t = useT("finance");
  const router = useRouter();
  const { data: keysResponse, isLoading: keysLoading } = useSystemAccountKeysQuery();
  const { data: mappingsResponse, isLoading: mappingsLoading } = useSystemAccountsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  // There is only a handful of these to configure and each is picked once, so the full account
  // list is loaded rather than the search-as-you-type endpoint voucher entry uses.
  const { data: accountsResponse, isLoading: accountsLoading } = useAccountsQuery();
  const [saveSystemAccount, { isLoading: isSaving }] = useSaveSystemAccountMutation();

  const [pending, setPending] = useState({});

  const keys = useMemo(() => keysResponse?.data ?? [], [keysResponse]);
  const accountOptions = useMemo(
    () =>
      (accountsResponse?.data ?? [])
        .filter((a) => a.isActive)
        .map((a) => ({ value: a.id, label: `${a.code} - ${a.name}` })),
    [accountsResponse]
  );
  const mappingByKey = useMemo(() => {
    const map = {};
    for (const m of mappingsResponse?.data ?? []) map[m.key] = m;
    return map;
  }, [mappingsResponse]);

  const handleSave = async (key) => {
    const accountId = pending[key];
    if (!accountId) return handleApiError(t("financeSystemAccounts.messages.pickAccount"));

    const result = await saveSystemAccount({ key, accountId });
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeSystemAccounts.messages.saved", { name: describeKey(key, t).label }));
    setPending((prev) => ({ ...prev, [key]: undefined }));
  };

  const isLoading = keysLoading || mappingsLoading || accountsLoading;

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between mb-3 flex-wrap">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeSystemAccounts.title")}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t("financeSystemAccounts.subtitle")}
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
          <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeSystemAccounts.exit")}
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-4 mt-3 max-w-3xl">
        {isLoading ? (
          <div className="py-10 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : keys.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-400">{t("financeSystemAccounts.empty")}</div>
        ) : (
          <div className="space-y-4">
            {keys.map((key) => {
              const info = describeKey(key, t);
              const current = mappingByKey[key];
              const value = pending[key] ?? current?.accountId ?? "";

              return (
                <div key={key} className="border border-gray-200 rounded-md p-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-gray-800">{info.label}</div>
                      {info.help && <div className="text-xs text-gray-500 mt-0.5">{info.help}</div>}
                    </div>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                        current ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {current ? t("financeSystemAccounts.configured") : t("financeSystemAccounts.notConfigured")}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={value}
                      onChange={(e) => setPending((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="flex-1 min-w-[260px] text-sm outline-none border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="">{t("financeSystemAccounts.selectAccount")}</option>
                      {accountOptions.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleSave(key)}
                      disabled={isSaving || !pending[key]}
                    >
                      {t("common.save")}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default FinanceSystemAccountsPage;
