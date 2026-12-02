"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import {
  usePostingTriggerSettingBySourceModuleQuery,
  useUpsertPostingTriggerSettingMutation,
} from "@/features/api/financePostingApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// `value` is sent to the API; label/description are translated at render via
// financePostingTriggerSettings.modules.<keySlug(value)>.{label,description}.
const MODULES = [
  { value: "Invoice", label: "Invoice", description: "Patient billing / invoices" },
  { value: "InvoiceReturn", label: "Invoice Return", description: "Bill cancellations / item returns" },
  { value: "PurchaseOrder", label: "Purchase Order", description: "Supplier purchase orders" },
  { value: "PurchaseReturn", label: "Purchase Return", description: "Returned goods to a supplier" },
];

// `value` is sent to the API; label translated via financePostingTriggerSettings.triggerModes.<keySlug(value)>.
const TRIGGER_MODE_OPTIONS = [
  { value: "Manual", label: "Manual only — Generate Voucher button" },
  { value: "OnConfirm", label: "Auto-fire on Confirm" },
  { value: "OnPaid", label: "Auto-fire on Paid" },
];

const ModuleRow = ({ mod }) => {
  const t = useT("finance");
  const modeLabel = (o) => t(`financePostingTriggerSettings.triggerModes.${keySlug(o.value)}`, { defaultValue: o.label });
  const moduleLabel = t(`financePostingTriggerSettings.modules.${keySlug(mod.value)}.label`, { defaultValue: mod.label });
  const moduleDescription = t(`financePostingTriggerSettings.modules.${keySlug(mod.value)}.description`, { defaultValue: mod.description });
  const { data: response, isLoading } = usePostingTriggerSettingBySourceModuleQuery(mod.value);
  const [upsert, { isLoading: isSaving }] = useUpsertPostingTriggerSettingMutation();
  const [pendingMode, setPendingMode] = useState(null);

  const currentMode = pendingMode ?? response?.data?.triggerMode ?? "Manual";

  const handleChange = async (value) => {
    setPendingMode(value);
    const result = await upsert({ sourceModule: mod.value, triggerMode: value });
    if (result?.error) {
      setPendingMode(null);
      return handleApiError(result.error?.data?.message || result.error);
    }
    handleApiSuccess(
      t("financePostingTriggerSettings.messages.updated", {
        module: moduleLabel,
        mode: modeLabel(TRIGGER_MODE_OPTIONS.find((o) => o.value === value) ?? { value, label: value }),
      })
    );
  };

  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-gray-100 last:border-b-0">
      <div>
        <div className="font-semibold text-gray-800">{moduleLabel}</div>
        <div className="text-sm text-gray-500">{moduleDescription}</div>
      </div>
      <select
        value={isLoading ? "Manual" : currentMode}
        onChange={(e) => handleChange(e.target.value)}
        disabled={isLoading || isSaving}
        className="border border-gray-300 rounded px-3 py-2 text-sm min-w-[280px]"
      >
        {TRIGGER_MODE_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{modeLabel(o)}</option>
        ))}
      </select>
    </div>
  );
};

const FinancePostingTriggerSettingsPage = () => {
  const t = useT("finance");
  const router = useRouter();

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financePostingTriggerSettings.title")}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {t("financePostingTriggerSettings.subtitle")}
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push(`/dashboard`)} className="shrink-0">
          <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financePostingTriggerSettings.exit")}
        </Button>
      </div>
      <Card className="border-2 border-primary shadow-lg pt-0 mt-6">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financePostingTriggerSettings.sourceModules")}</CardTitle>
          <CardDescription>{t("financePostingTriggerSettings.sourceModulesHint")}</CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          {MODULES.map((mod) => (
            <ModuleRow key={mod.value} mod={mod} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default FinancePostingTriggerSettingsPage;
