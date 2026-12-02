"use client";

import React, { useEffect, useMemo, useState } from "react";
import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { useGetOPDOPVisitListQuery } from "@/features/api/visitApi";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import { useGetDischargeInstructionsQuery } from "@/features/api/opdMasterApi";
import { useUsersQuery } from "@/features/api/usersApi";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

const formatDateTime = (
  value: string | null | undefined,
  lang: string
) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const DischargeList = () => {
  const t: any = useT("ipd");
  const { lang } = useLocaleFormat();
  const { data: dischargeResponse, isLoading: dischargeLoading } =
    useGetDischargeInstructionsQuery();
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [filteredDischargeData, setFilteredDischargeData] = useState<any[]>([]);

  const { data: visitResponse } = useGetOPDOPVisitListQuery({ pageSize: 1000 });
  const { data: doctorsResponse } = useDoctorsQuery({ pageSize: 1000 });
  // ProvidedBy on a discharge instruction is a System User (whoever recorded
  // it — doctor, nurse, or admin), not necessarily a row in ProviderMaster,
  // so a plain doctor lookup misses non-provider users entirely.
  const { data: usersResponse } = useUsersQuery({ pageSize: 1000 });

  const visitById = useMemo(
    () =>
      (visitResponse?.data ?? []).reduce(
        (acc: Record<string, any>, item: any) => {
          acc[String(item?.id)] = item;
          return acc;
        },
        {}
      ),
    [visitResponse]
  );

  const doctorById = useMemo(
    () =>
      (doctorsResponse?.data ?? []).reduce(
        (acc: Record<string, string>, item: any) => {
          acc[String(item?.id)] = item?.providerName || item?.name || "-";
          return acc;
        },
        {}
      ),
    [doctorsResponse]
  );

  const userById = useMemo(
    () =>
      (usersResponse?.data ?? []).reduce(
        (acc: Record<string, string>, item: any) => {
          acc[String(item?.id)] = [item?.firstname, item?.lastname]
            .filter(Boolean)
            .join(" ") || "-";
          return acc;
        },
        {}
      ),
    [usersResponse]
  );

  const tableData = useMemo(
    () =>
      (dischargeResponse?.data ?? []).map((item: any) => {
        const visit = visitById[String(item?.opVisitId)] ?? {};

        return {
          id: item?.id,
          patientName:
            visit?.patientName ||
            `${visit?.patient?.patientName ?? ""} ${visit?.patient?.patientMiddleName ?? ""} ${visit?.patient?.patientLastName ?? ""}`.trim() ||
            "-",
          patientNameArabic: visit?.patientNameArabic || visit?.patient?.patientNameArabic || null,
          patientId: visit?.patientId ?? "-",
          mrn: visit?.patient?.mrn ?? visit?.mrn ?? visit?.patientId ?? "-",
          visitNumber:
            visit?.visitNumber ||
            visit?.opVisitNumber ||
            item?.opVisitId ||
            "-",
          opVisitId: item?.opVisitId ?? "-",
          dischargeDisposition: item?.dischargeDisposition ?? "-",
          patientAcknowledged: item?.patientAcknowledged
            ? t("common.yes")
            : t("common.no"),
          // "Doctor Name" means the attending physician for the visit, not
          // whoever happened to be logged in when the discharge note was
          // recorded (ProvidedBy is the recording user — often a nurse or
          // admin, not necessarily a doctor).
          doctorName:
            visit?.providerName ||
            doctorById[String(item?.providedBy)] ||
            doctorById[String(item?.dischargedBy)] ||
            userById[String(item?.providedBy)] ||
            userById[String(item?.dischargedBy)] ||
            "-",
          providedAt: formatDateTime(item?.providedAt, lang),
          createdOn: formatDateTime(item?.createdOn, lang),
          generalInstructions: item?.generalInstructions ?? "-",
          dietInstructions: item?.dietInstructions ?? "-",
          activityRestrictions: item?.activityRestrictions ?? "-",
          warningSigns: item?.warningSigns ?? "-",
          whenToSeekHelp: item?.whenToSeekHelp ?? "-",
          isActive: item?.isActive ? t("common.yes") : t("common.no"),
          isActiveFlag: !!item?.isActive,
        };
      }),
    [dischargeResponse, visitById, doctorById, t, lang]
  );

  useEffect(() => {
    setFilteredDischargeData(tableData);
    setCurrentPage(1);
  }, [tableData]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDischargeData.length / rowsPerPage)
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * rowsPerPage;
  const paginatedDischargeData = filteredDischargeData.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  const dischargeColumns = [
    {
      header: t("dischargeList.columns.patientName"),
      accessor: "patientName",
      sortable: true,
      columnSearchable: true,
      render: (row: any) => (
        <div>
          <div>{row?.patientName}</div>
          {row?.patientNameArabic && (
            <div dir="rtl" className="text-xs text-gray-500 text-start">
              {row.patientNameArabic}
            </div>
          )}
        </div>
      ),
    },

    {
      header: t("dischargeList.columns.visitNo"),
      accessor: "visitNumber",
      sortable: true,
      columnSearchable: true,
      render: (row: any) => <bdi>{row?.visitNumber}</bdi>,
    },
    {
      header: t("dischargeList.columns.doctorName"),
      accessor: "doctorName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("dischargeList.columns.dischargedAt"),
      accessor: "providedAt",
      sortable: true,
      columnSearchable: true,
      render: (row: any) => <bdi>{row?.providedAt}</bdi>,
    },
    {
      header: t("dischargeList.columns.acknowledged"),
      accessor: "patientAcknowledged",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("dischargeList.columns.status"),
      accessor: "isActive",
      sortable: true,
      render: (row: any) => (
        <span
          className={`rounded-full px-2 py-1 text-xs font-medium ${
            row.isActiveFlag
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          {row.isActive}
        </span>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="mt-5 grid grid-cols-1">
        <div className="flex flex-col md:flex-row justify-between items-center gap-3">
          <h1 className="text-2xl font-semibold text-gray-700">
            {t("dischargeList.title")}
          </h1>
        </div>

        <div className="mt-4 bg-white border border-gray-200 rounded-md p-4">
          <DataTable
            height="auto"
            columns={dischargeColumns}
            data={tableData}
            paginatedData={paginatedDischargeData}
            notfound={
              dischargeLoading
                ? t("dischargeList.loading")
                : t("dischargeList.empty")
            }
            pageName={t("dischargeList.pageName")}
            onFilteredDataChange={(filtered) => {
              setFilteredDischargeData(filtered);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="mt-8">
          <div className="flex gap-3 justify-between items-center mt-5 flex-col lg:flex-row">
            <div className="text-sm">
              <Trans
                t={t}
                i18nKey="dischargeList.showing"
                values={{
                  from: filteredDischargeData.length === 0 ? 0 : startIndex + 1,
                  to: Math.min(
                    startIndex + rowsPerPage,
                    filteredDischargeData.length
                  ),
                  total: filteredDischargeData.length,
                  count: filteredDischargeData.length,
                }}
                components={{ strong: <strong /> }}
              />
            </div>

            <div className="flex gap-5 justify-between items-center flex-col lg:flex-row">
              <div className="w-28 flex items-center gap-2">
                <span className="text-sm text-gray-700">
                  {t("dischargeList.rows")}
                </span>
                <CustomSelect
                  name="rowsPerPage"
                  options={[
                    { label: "12", value: 12 },
                    { label: "20", value: 20 },
                    { label: "50", value: 50 },
                    { label: "100", value: 100 },
                  ]}
                  value={rowsPerPage}
                  onChange={(val) => {
                    setRowsPerPage(Number(val));
                    setCurrentPage(1);
                  }}
                  placeholder={t("dischargeList.rowsPlaceholder")}
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <Pagination
                  page={safeCurrentPage}
                  totalPages={totalPages}
                  onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  onNext={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  onPage={(p) => setCurrentPage(p)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DischargeList;
