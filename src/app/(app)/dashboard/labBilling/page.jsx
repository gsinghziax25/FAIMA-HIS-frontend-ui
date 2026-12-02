"use client";

import React, { useState } from "react";
import { FiSearch, FiUser, FiX } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { useLazySearchPatientsQuery } from "@/features/api/opdWorkflowApi";
import { useT } from "@/lib/i18n/useT";
import { labelClass, inputClass } from "@/components/billing/billingShared";
import BillingPanel from "@/components/billing/BillingPanel";
import FeeRulesCard from "@/components/billing/FeeRulesCard";

// Lab, Radiology & Procedure Billing: patient search + the common BillingPanel
// (components/billing). All charge listing, selection, voiding and invoice
// generation lives in the panel so other screens can embed the same interface.
export default function LabBillingPage() {
  const t = useT("lab");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [triggerSearch, { data: searchResult, isFetching: isSearching }] = useLazySearchPatientsQuery();
  const patients = searchResult?.data?.patients ?? [];
  const patientId = selectedPatient?.patientId;

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    triggerSearch({ name: searchTerm.trim() });
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 pt-4 w-full">
      <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("labBilling.titleAll")}</h1>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6 space-y-6">
        <div>
          <span className={labelClass}>{t("labBilling.patient")}</span>
          {selectedPatient ? (
            <div className="flex items-center justify-between rounded-lg border border-[#446986]/30 bg-[#446986]/5 p-3">
              <div className="flex items-center gap-3">
                <FiUser className="w-5 h-5 text-[#446986]" />
                <div>
                  <p className="text-sm font-semibold text-gray-800">{selectedPatient.fullName}</p>
                  <p className="text-xs text-gray-500">
                    {t("labBilling.mrn")}: <bdi>{selectedPatient.mrn}</bdi> · {selectedPatient.gender},{" "}
                    {t("labBilling.ageYears", { age: selectedPatient.age })}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="text-gray-400 hover:text-red-500 cursor-pointer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  className={inputClass}
                  placeholder={t("labBilling.searchPlaceholder")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Button type="submit" variant="outline" size="sm">
                  <FiSearch className="w-4 h-4" />
                </Button>
              </form>
              {isSearching && <p className="mt-2 text-xs text-gray-400">{t("labBilling.searching")}</p>}
              {patients.length > 0 && (
                <div className="mt-2 divide-y divide-gray-100 rounded-lg border border-gray-200">
                  {patients.map((p) => (
                    <div
                      key={p.patientId}
                      onClick={() => setSelectedPatient(p)}
                      className="flex cursor-pointer items-center justify-between px-3.5 py-2.5 hover:bg-gray-50"
                    >
                      <span className="text-sm text-gray-700">{p.fullName}</span>
                      <span className="text-xs text-gray-400">
                        {t("labBilling.mrn")}: <bdi>{p.mrn}</bdi>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* The page itself is menu-gated, so everyone who can open it may bill. The
            missing-charges worklist is entity-wide, so it shows with or without a patient. */}
        <BillingPanel patientId={patientId} patientName={selectedPatient?.fullName} canBill showMissingCharges />

        <FeeRulesCard />
      </div>
    </div>
  );
}
