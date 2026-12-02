"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useGetFeeRulesQuery, useSaveFeeRuleMutation } from "@/features/api/procedureBillingApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { labelClass, inputClass, asList } from "./billingShared";
import useCanBill from "./useCanBill";

// Billing policy the investigation document leaves open, set by the billing desk:
//   * Registration fee - charged once per new patient (empty / 0 = no fee).
//   * Free follow-up window - a visit to the same provider within N days carries no consultation fee
//     (empty / 0 = every visit is charged).
export default function FeeRulesCard() {
  const t = useT("lab");
  const canEdit = useCanBill();
  const { data } = useGetFeeRulesQuery();
  const [saveRule, { isLoading }] = useSaveFeeRuleMutation();
  const rules = asList(data);
  const [registration, setRegistration] = useState("");
  const [freeDays, setFreeDays] = useState("");

  // Each field follows ONLY its own saved rule, so saving one rule never resets an unsaved edit in the other.
  const savedRegistration = rules.find((r) => r.feeType === "Registration")?.amount;
  const savedFreeDays = rules.find((r) => r.feeType === "FollowUp")?.freeDays;
  useEffect(() => {
    setRegistration(savedRegistration != null ? String(savedRegistration) : "");
  }, [savedRegistration]);
  useEffect(() => {
    setFreeDays(savedFreeDays != null ? String(savedFreeDays) : "");
  }, [savedFreeDays]);

  const save = async (rule) => {
    try {
      await saveRule(rule).unwrap();
      handleApiSuccess(t("labBilling.feeRules.saved"));
    } catch (error) {
      handleApiError(error?.data ? error : t("labBilling.feeRules.failed"));
    }
  };

  const regValid = registration === "" || (Number(registration) >= 0 && /^\d+(\.\d{1,2})?$/.test(registration));
  const daysValid = freeDays === "" || (Number.isInteger(Number(freeDays)) && Number(freeDays) >= 0 && Number(freeDays) <= 365);

  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <h3 className="mb-3 text-base font-semibold text-gray-800">{t("labBilling.feeRules.title")}</h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass}>{t("labBilling.feeRules.registration")}</label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              step="0.01"
              disabled={!canEdit}
              value={registration}
              onChange={(e) => setRegistration(e.target.value)}
              className={inputClass}
            />
            <Button
              type="button"
              variant="outline"
              disabled={!canEdit || isLoading || !regValid}
              onClick={() =>
                save({ feeType: "Registration", amount: registration === "" ? 0 : Number(registration), isActive: true })
              }
            >
              {t("labBilling.feeRules.save")}
            </Button>
          </div>
          <p className="mt-1 text-[11px] text-gray-500">{t("labBilling.feeRules.registrationHint")}</p>
        </div>
        <div>
          <label className={labelClass}>{t("labBilling.feeRules.followUp")}</label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              max="365"
              step="1"
              disabled={!canEdit}
              value={freeDays}
              onChange={(e) => setFreeDays(e.target.value)}
              className={inputClass}
            />
            <Button
              type="button"
              variant="outline"
              disabled={!canEdit || isLoading || !daysValid}
              onClick={() =>
                save({ feeType: "FollowUp", freeDays: freeDays === "" ? 0 : Number(freeDays), isActive: true })
              }
            >
              {t("labBilling.feeRules.save")}
            </Button>
          </div>
          <p className="mt-1 text-[11px] text-gray-500">{t("labBilling.feeRules.followUpHint")}</p>
        </div>
      </div>
    </div>
  );
}
