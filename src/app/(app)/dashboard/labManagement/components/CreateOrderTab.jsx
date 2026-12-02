"use client";

import React, { useMemo, useState } from "react";
import { FiSearch, FiUser, FiX } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { useLazySearchPatientsQuery } from "@/features/api/opdWorkflowApi";
import { useGetLabTestMasterQuery } from "@/features/api/labMasterApi";
import { useCreateOrderMutation } from "@/features/api/labWorkflowApi";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { formatMoney } from "@/lib/billing/currency";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const PRIORITIES = ["Routine", "Urgent", "STAT"];

const CreateOrderTab = () => {
  const t = useT("lab");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedTestIds, setSelectedTestIds] = useState([]);
  const [priority, setPriority] = useState("Routine");
  const [testFilter, setTestFilter] = useState("");

  const [triggerSearch, { data: searchResult, isFetching: isSearching }] =
    useLazySearchPatientsQuery();
  const { data: testData, isLoading: isLoadingTests } = useGetLabTestMasterQuery({
    pageSize: 200,
  });
  const [createOrder, { isLoading: isCreating }] = useCreateOrderMutation();

  const patients = searchResult?.data?.patients ?? [];
  const tests = testData?.data ?? [];

  // Deactivated tests (e.g. superseded duplicates) are not orderable.
  const filteredTests = useMemo(() => {
    const orderable = tests.filter((test) => test.isActive !== false);
    if (!testFilter.trim()) return orderable;
    const q = testFilter.trim().toLowerCase();
    return orderable.filter(
      (test) => test.name?.toLowerCase().includes(q) || test.code?.toLowerCase().includes(q)
    );
  }, [tests, testFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    triggerSearch({ name: searchTerm.trim() });
  };

  const toggleTest = (id) => {
    setSelectedTestIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const resetForm = () => {
    setSelectedPatient(null);
    setSelectedTestIds([]);
    setPriority("Routine");
    setSearchTerm("");
    setTestFilter("");
  };

  const handleSubmit = async () => {
    if (!selectedPatient || selectedTestIds.length === 0) return;
    const user = getCurrentUser();
    const payload = buildCreatePayload({
      patientId: selectedPatient.patientId,
      testIds: selectedTestIds,
      priority,
      orderedBy: user?.id || null,
    });
    try {
      const res = await createOrder(payload).unwrap();
      handleApiSuccess(
        t("labOrder.created", { number: res?.data?.orderNumber || "" })
      );
      resetForm();
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Patient selection */}
      <div>
        <span className={labelClass}>{t("labOrder.patient")}</span>
        {selectedPatient ? (
          <div className="flex items-center justify-between rounded-lg border border-[#446986]/30 bg-[#446986]/5 p-3">
            <div className="flex items-center gap-3">
              <FiUser className="w-5 h-5 text-[#446986]" />
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  {selectedPatient.fullName}
                </p>
                <p className="text-xs text-gray-500">
                  {t("labOrder.mrn")}: <bdi>{selectedPatient.mrn}</bdi> · {selectedPatient.gender},{" "}
                  <bdi>{t("labOrder.ageYears", { age: selectedPatient.age })}</bdi>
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
                placeholder={t("labOrder.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Button type="submit" variant="outline" size="sm">
                <FiSearch className="w-4 h-4" />
              </Button>
            </form>
            {isSearching && (
              <p className="text-xs text-gray-400 mt-2">{t("labOrder.searching")}</p>
            )}
            {!isSearching && patients.length > 0 && (
              <div className="mt-2 max-h-64 overflow-y-auto rounded-lg border border-gray-200 divide-y">
                {patients.map((p) => (
                  <button
                    key={p.patientId}
                    type="button"
                    onClick={() => setSelectedPatient(p)}
                    className="w-full text-start p-3 hover:bg-gray-50 cursor-pointer"
                  >
                    <p className="text-sm font-medium text-gray-800">{p.fullName}</p>
                    <p className="text-xs text-gray-500">
                      {t("labOrder.mrn")}: <bdi>{p.mrn}</bdi> · {p.gender},{" "}
                      <bdi>{t("labOrder.ageYears", { age: p.age })}</bdi> · <bdi>{p.phone}</bdi>
                    </p>
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        <div className="mt-4">
          <span className={labelClass}>{t("labOrder.priority")}</span>
          <div className="flex gap-2">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={`px-4 py-2 text-sm rounded-lg border font-medium cursor-pointer transition ${
                  priority === p
                    ? "bg-[#446986] text-white border-[#446986]"
                    : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                }`}
              >
                {t(`labOrder.priorities.${keySlug(p)}`, { defaultValue: p })}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Test selection */}
      <div>
        <span className={labelClass}>{t("labOrder.testsSelected", { n: selectedTestIds.length })}</span>
        <input
          className={inputClass}
          placeholder={t("labOrder.filterPlaceholder")}
          value={testFilter}
          onChange={(e) => setTestFilter(e.target.value)}
        />
        <div className="mt-2 max-h-72 overflow-y-auto rounded-lg border border-gray-200 divide-y">
          {isLoadingTests && <p className="p-3 text-xs text-gray-400">{t("labOrder.loadingTests")}</p>}
          {!isLoadingTests && filteredTests.length === 0 && (
            <p className="p-3 text-xs text-gray-400">{t("labOrder.noTests")}</p>
          )}
          {filteredTests.map((test) => (
            <label
              key={test.id}
              className="flex items-center justify-between p-3 hover:bg-gray-50 cursor-pointer"
            >
              <div>
                <p className="text-sm font-medium text-gray-800">{test.name}</p>
                <p className="text-xs text-gray-500">
                  <bdi>{test.code}</bdi> · {test.categoryName || "—"} · <bdi>{test.price != null ? formatMoney(test.price) : "-"}</bdi>
                </p>
              </div>
              <input
                type="checkbox"
                checked={selectedTestIds.includes(test.id)}
                onChange={() => toggleTest(test.id)}
                className="w-4 h-4 accent-[#446986]"
              />
            </label>
          ))}
        </div>

        <div className="mt-4 flex justify-end">
          <Button
            variant="primary"
            disabled={!selectedPatient || selectedTestIds.length === 0 || isCreating}
            loading={isCreating}
            onClick={handleSubmit}
          >
            {t("labOrder.createOrder")}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CreateOrderTab;
