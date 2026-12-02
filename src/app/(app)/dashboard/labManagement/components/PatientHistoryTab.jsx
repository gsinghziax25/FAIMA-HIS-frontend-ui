"use client";

import React, { useState } from "react";
import { FiSearch, FiUser, FiX } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useLazySearchPatientsQuery } from "@/features/api/opdWorkflowApi";
import { useGetPatientLabHistoryQuery } from "@/features/api/labWorkflowApi";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const getColumns = (t, date) => [
  { header: t("labHistory.columns.test"), accessor: "testName", sortable: true, columnSearchable: true },
  {
    header: t("labHistory.columns.result"),
    accessor: "resultValue",
    render: (row) => <bdi>{`${row.resultValue ?? "—"} ${row.unit ?? ""}`.trim()}</bdi>,
  },
  {
    header: t("labHistory.columns.referenceRange"),
    accessor: "referenceRange",
    render: (row) => (row.referenceRange ? <bdi>{row.referenceRange}</bdi> : "—"),
  },
  {
    header: t("labHistory.columns.abnormal"),
    accessor: "isAbnormal",
    render: (row) => (
      <span
        className={`text-xs font-semibold px-2 py-1 rounded-full border ${
          row.isAbnormal
            ? "bg-orange-50 text-orange-700 border-orange-200"
            : "bg-green-50 text-green-700 border-green-200"
        }`}
      >
        {row.isAbnormal ? t("labHistory.flag.abnormal") : t("labHistory.flag.normal")}
      </span>
    ),
  },
  {
    header: t("labHistory.columns.resultDate"),
    accessor: "resultDate",
    render: (row) => (row.resultDate ? <bdi>{date(row.resultDate)}</bdi> : "—"),
  },
];

const PatientHistoryTab = () => {
  const t = useT("lab");
  const { date } = useLocaleFormat();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [triggerSearch, { data: searchResult, isFetching: isSearching }] =
    useLazySearchPatientsQuery();

  const { data: historyData, isFetching: isLoadingHistory } = useGetPatientLabHistoryQuery(
    { patientId: selectedPatient?.patientId, fromDate: fromDate || undefined, toDate: toDate || undefined },
    { skip: !selectedPatient }
  );

  const patients = searchResult?.data?.patients ?? [];
  const results = historyData?.data?.results ?? [];

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    triggerSearch({ name: searchTerm.trim() });
  };

  return (
    <div>
      <div className="max-w-xl">
        <span className={labelClass}>{t("labHistory.patient")}</span>
        {selectedPatient ? (
          <div className="flex items-center justify-between rounded-lg border border-[#446986]/30 bg-[#446986]/5 p-3">
            <div className="flex items-center gap-3">
              <FiUser className="w-5 h-5 text-[#446986]" />
              <div>
                <p className="text-sm font-semibold text-gray-800">{selectedPatient.fullName}</p>
                <p className="text-xs text-gray-500">
                  {t("labHistory.mrn")} <bdi>{selectedPatient.mrn}</bdi> · {selectedPatient.gender},{" "}
                  {t("labHistory.ageYears", { age: selectedPatient.age })}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPatient(null)}
              aria-label={t("labHistory.clearAria")}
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
                placeholder={t("labHistory.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Button type="submit" variant="outline" size="sm" aria-label={t("labHistory.searchAria")}>
                <FiSearch className="w-4 h-4" />
              </Button>
            </form>
            {isSearching && <p className="text-xs text-gray-400 mt-2">{t("labHistory.searching")}</p>}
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
                      {t("labHistory.mrn")} <bdi>{p.mrn}</bdi> · {p.gender}, {t("labHistory.ageYears", { age: p.age })} ·{" "}
                      <bdi>{p.phone}</bdi>
                    </p>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {selectedPatient && (
        <>
          <div className="flex flex-wrap items-end gap-3 mt-6">
            <div>
              <span className={labelClass}>{t("labHistory.fromDate")}</span>
              <input type="date" className={inputClass} value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            </div>
            <div>
              <span className={labelClass}>{t("labHistory.toDate")}</span>
              <input type="date" className={inputClass} value={toDate} onChange={(e) => setToDate(e.target.value)} />
            </div>
          </div>

          <div className="mt-4">
            {isLoadingHistory ? (
              <TableSkeleton rowsPerPage={10} />
            ) : (
              <DataTable
                columns={getColumns(t, date)}
                data={results}
                cardShow={true}
                pageName={t("labHistory.pageName", { name: selectedPatient.fullName })}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default PatientHistoryTab;
