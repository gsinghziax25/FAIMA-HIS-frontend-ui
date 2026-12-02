"use client";
import { useGetTodaysQueueQuery } from "@/features/api/opdWorkflowApi";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { formatWaitTime } from "./helper";
import DataTable from "@/components/reuseableComponents/DataTable";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import Pagination from "@/components/reuseableComponents/Pagination";
import { pageSizeOptions } from "@/utils/constants";
import { getAuthContext } from "@/hooks/useAuth";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { Users, Clock, Stethoscope, DoorOpen, CheckCircle2, PauseCircle } from "lucide-react";

// Status -> badge color map (no blue; red/theme-forward palette)
const STATUS_STYLES = {
  WAITING: "bg-amber-50 text-amber-700 border border-amber-200",
  IN_CONSULTATION: "bg-red-50 text-red-700 border border-red-200",
  ROOMED: "bg-violet-50 text-violet-700 border border-violet-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  ON_HOLD: "bg-slate-100 text-slate-600 border border-slate-200",
};

const PRIORITY_STYLES = {
  Urgent: "bg-red-100 text-red-700",
  High: "bg-orange-100 text-orange-700",
  Normal: "bg-gray-100 text-gray-600",
};

const formatTime = (time) => {
  if (!time) return "-";

  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const PatientQueuePage = () => {
  const t = useT("opd");
  const { providerMasterId, role } = getAuthContext();
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filteredTableData, setFilteredTableData] = useState([]);

  const queryParams = useMemo(
    () => ({
      ...(role === "Doctor" && providerMasterId
        ? { providerId: providerMasterId }
        : {}),
    }),
    [role, providerMasterId]
  );

  const { data: patientQueue, isLoading } = useGetTodaysQueueQuery(queryParams);

  const summary = patientQueue?.data ?? {};

  const statCards = [
    { id: "total", label: t("queue.stats.total"), value: summary.totalPatients ?? 0, icon: Users, iconBg: "bg-red-50", iconColor: "text-red-600" },
    { id: "waiting", label: t("queue.stats.waiting"), value: summary.waiting ?? 0, icon: Clock, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
    { id: "inConsultation", label: t("queue.stats.inConsultation"), value: summary.inConsultation ?? 0, icon: Stethoscope, iconBg: "bg-rose-50", iconColor: "text-rose-600" },
    { id: "roomed", label: t("queue.stats.roomed"), value: summary.roomed ?? 0, icon: DoorOpen, iconBg: "bg-violet-50", iconColor: "text-violet-600" },
    { id: "completed", label: t("queue.stats.completed"), value: summary.completed ?? 0, icon: CheckCircle2, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
    { id: "onHold", label: t("queue.stats.onHold"), value: summary.onHold ?? 0, icon: PauseCircle, iconBg: "bg-slate-100", iconColor: "text-slate-500" },
  ];

  const tableData = useMemo(
    () =>
      patientQueue?.data?.patients?.map((patient) => ({
        tokenNumber: patient.tokenNumber,
        patientName: patient.patientName,
        patientNameArabic: patient.patientNameArabic,
        visitNumber: patient.visitNumber,
        appointmentTime: patient.appointmentTime,
        checkInTime: patient.checkInTime,
        status: patient.status,
        priority: patient.priority,
        chiefComplaint: patient.chiefComplaint,
        waitTime: formatWaitTime(patient.waitTime, t),
        patientId: patient.patientId,
        visitId: patient.visitId,
        appointmentId: patient.appointmentId,
        roonName: patient?.roomName || "-",
      })) ?? [],
    [patientQueue, t]
  );

  console.log("tableData", tableData);

  useEffect(() => {
    setFilteredTableData(tableData);
  }, [tableData]);

  const totalPages = Math.max(1, Math.ceil(filteredTableData.length / rowsPerPage));

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredTableData.slice(start, start + rowsPerPage);
  }, [filteredTableData, currentPage, rowsPerPage]);

  const handleFilteredDataChange = useCallback((filtered) => {
    setFilteredTableData(filtered);
    setCurrentPage(1);
  }, []);

  const columns = [
    {
      header: t("queue.columns.token"),
      accessor: "tokenNumber",
      sortable: true,
      render: (row) => (
        <div className="max-w-40">
          <span className="px-2.5 py-1 rounded-full text-lg font-semibold text-gray-600">
          <bdi>#{row.tokenNumber}</bdi>
        </span>
        </div>
      ),
    },
    {
      header: t("queue.columns.patient"),
      accessor: "patientName",
      sortable: true,
      render: (row) => (
        <div className="leading-tight">
          <p className="font-medium text-gray-900">{row.patientName}</p>
          {row.patientNameArabic && (
            <p dir="rtl" className="text-xs text-gray-500 text-start">
              {row.patientNameArabic}
            </p>
          )}
          <p className="text-xs text-gray-500">
            <bdi>{row.visitNumber}</bdi>
          </p>
        </div>
      ),
    },
    {
      header: t("queue.columns.appointmentTime"),
      accessor: "appointmentTime",
      sortable: false,
     render: (row) => <bdi>{formatTime(row.appointmentTime)}</bdi>,
    },
    {
      header: t("queue.columns.checkInTime"),
      accessor: "checkInTime",
      sortable: false,
      render: (row) => <bdi>{formatTime(row.checkInTime)}</bdi>,
    },
        {
      header: t("queue.columns.room"),
      accessor: "roonName",
      render: (row) => (
        <div className="max-w-40 leading-5 text-gray-600">
          <p>{row.roonName || "-"}</p>
        </div>
      ),
    },
    {
      header: t("queue.columns.status"),
      accessor: "status",
      sortable: true,
      render: (row) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
            STATUS_STYLES[row.status] ?? "bg-gray-100 text-gray-600 border border-gray-200"
          }`}
        >
          {row.status
            ? t(`queue.status.${keySlug(row.status)}`, {
                defaultValue: row.status.replace("_", " "),
              })
            : row.status}
        </span>
      ),
    },
    {
      header: t("queue.columns.priority"),
      accessor: "priority",
      render: (row) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
            PRIORITY_STYLES[row.priority] ?? "bg-gray-100 text-gray-600"
          }`}
        >
          {row.priority
            ? t(`queue.priority.${keySlug(row.priority)}`, {
                defaultValue: row.priority,
              })
            : row.priority}
        </span>
      ),
    },
    {
      header: t("queue.columns.waitTime"),
      accessor: "waitTime",
      sortable: true,
      render: (row) => <span className="py-2 text-gray-700">{row.waitTime}</span>,
    },
  ];

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-14 pt-4 w-full">
      <div className="flex items-center justify-between gap-2 mb-6 mt-2">
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("queue.title")}</h1>
      </div>

      {/* Summary stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="flex items-center gap-3 bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3.5"
            >
              <div className={`flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ${card.iconBg}`}>
                <Icon className={`w-5 h-5 ${card.iconColor}`} strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold text-gray-900 leading-none">
                  {isLoading ? "-" : card.value}
                </p>
                <p className="text-xs text-gray-500 mt-1 truncate">{card.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-gray-200 rounded-md">
        <DataTable
          columns={columns}
          data={tableData}
          paginatedData={paginatedData}
          onFilteredDataChange={handleFilteredDataChange}
          showSearchAndFilter={false}
          cardShow={true}
          pageName={t("queue.tableName")}
          loading={isLoading}
        />
      </div>

      <div className="mt-8">
        <div className="flex gap-3 justify-between items-center mt-5 flex-col lg:flex-row">
          <div className="text-sm">
            <Trans
              t={t}
              i18nKey="queue.pagination.showing"
              values={{ page: currentPage, total: totalPages }}
              components={{ strong: <strong /> }}
            />
          </div>

          <div className="flex gap-5 justify-between items-center flex-col lg:flex-row">
            <div className="w-28 flex items-center gap-2">
              <span className="text-sm text-gray-700">{t("queue.pagination.rows")}</span>
              <CustomSelect
                name="rowsPerPage"
                options={pageSizeOptions}
                value={rowsPerPage}
                onChange={(val) => {
                  setRowsPerPage(Number(val));
                  setCurrentPage(1);
                }}
                placeholder={t("queue.pagination.rowsPlaceholder")}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
                onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                onPage={(p) => setCurrentPage(p)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientQueuePage;