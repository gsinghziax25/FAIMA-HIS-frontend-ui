import DataTable from "@/components/reuseableComponents/DataTable";
import { Card } from "@/components/ui/card";
import { useGetPatientPastVisitsQuery } from "@/features/api/opdWorkflowApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";
import { ClipboardList } from "lucide-react";
import React, { useMemo } from "react";

// Same semantics as utils/helpers formatDate (zoneless timestamps are UTC, shown in IST),
// only the locale follows the UI language.
const formatVisitDate = (date, lang) => {
  if (!date) return "-";

  const normalizedDate = date.endsWith("Z") ? date : `${date}Z`;
  const d = new Date(normalizedDate);
  const datePart = d.toLocaleDateString(dateLocale(lang), {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString(timeLocale(lang), {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${datePart}, ${timePart}`;
};

const VisitHistory = ({ patientId }) => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const { data: pastVisitsResponse, isLoading } = useGetPatientPastVisitsQuery(
    { patientId },
    { skip: !patientId }
  );

  const tableData = useMemo(() => {
    const visits = pastVisitsResponse?.data?.visits ?? [];
    return visits.map((visit) => ({
      id: visit.visitId,
      visitId: visit.visitId,
      visitNumber: visit.visitNumber,
      visitDate: formatVisitDate(visit.visitDate, lang),
      providerName: visit.providerName,
      department: visit.department,
      chiefComplaint: visit.chiefComplaint,
      diagnoses: visit.diagnoses ?? [],
      prescriptions: visit.prescriptions ?? [],
      visitStatus: visit.visitStatus,
      followUpNotes: visit.followUpNotes,
    }));
  }, [pastVisitsResponse, lang]);

  const getVisitHistoryColumns = () => [
    {
      header: t("nurseVisit.visits.visitDate"),
      accessor: "visitDate",
      sortable: true,
      render: (row) => (
        <div>
          {" "}
          <p>{row.visitDate}</p>{" "}
        </div>
      ),
    },
    {
      header: t("nurseVisit.visits.visitNumber"),
      accessor: "visitNumber",
      sortable: true,
      render: (row) => (
        <div>
          {" "}
          <p className="font-medium">
            <bdi>{row.visitNumber}</bdi>
          </p>{" "}
        </div>
      ),
    },
    {
      header: t("nurseVisit.visits.provider"),
      accessor: "providerName",
      sortable: true,
      render: (row) => (
        <div className="py-1.5">
          {" "}
          <p>{row.providerName || "-"}</p>{" "}
        </div>
      ),
    },
    {
      header: t("nurseVisit.visits.statusHeader"),
      accessor: "visitStatus",
      sortable: true,
      render: (row) => {
        const statusStyles = {
          Completed: "bg-green-100 text-green-700",
          Cancelled: "bg-red-100 text-red-700",
          Triaged: "bg-yellow-100 text-yellow-700",
          "In Consultation": "bg-blue-100 text-blue-700",
        };
        return (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              statusStyles[row.visitStatus] || "bg-gray-100 text-gray-700"
            }`}
          >
            {" "}
            {row.visitStatus
              ? t(`nurseVisit.visits.status.${keySlug(row.visitStatus)}`, {
                  defaultValue: row.visitStatus,
                })
              : "-"}{" "}
          </span>
        );
      },
    },
  ];

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const columns = useMemo(() => getVisitHistoryColumns(), [t]);
  const totalVisits = pastVisitsResponse?.data?.totalVisits ?? 0;

  return (
    <div className="rounded-lg bg-white overflow-hidden">
      <div className="">
        {/* Section Header */}{" "}
        <div className="flex items-center justify-between border-gray-200 px-5 py-2">
          {" "}
          {/* Left: Icon + Heading */}{" "}
          <div className="flex items-center gap-3">
            {" "}
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50">
              {" "}
              <ClipboardList className="h-5 w-5 text-red-500" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h2 className="text-base font-semibold text-primary">
                {" "}
                {t("nurseVisit.visits.title")}{" "}
              </h2>{" "}
              <p className=" text-sm text-gray-500">
                {" "}
                {t("nurseVisit.visits.subtitle")}{" "}
              </p>{" "}
            </div>{" "}
          </div>{" "}
          {/* Right: Visit Count */}{" "}
          <div className="text-end">
            {" "}
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {" "}
              {t("nurseVisit.visits.totalVisits")}{" "}
            </p>{" "}
            <p className="mt-0.5 text-sm font-semibold text-primary">
              {" "}
              {totalVisits > 0
                ? t("nurseVisit.visits.visitsCount", { count: totalVisits })
                : t("nurseVisit.visits.noVisits")}{" "}
            </p>{" "}
          </div>{" "}
        </div>
        <DataTable
          columns={columns}
          data={tableData}
          height="auto"
          pageName={t("nurseVisit.visits.title")}
          cardShow={true}
          loading={isLoading}
          showGlobalSearch={false}
          showSearchAndFilter={false}
        />
      </div>
    </div>
  );
};

export default VisitHistory;
