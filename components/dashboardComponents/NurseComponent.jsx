"use client";
import { useGetTodaysQueueQuery } from "@/features/api/opdWorkflowApi";
import { useAuth } from "@/hooks/useAuth";
import { formatWaitTime } from "@/src/app/(app)/dashboard/patient-queue/helper";
import StatCard from "@/src/app/crm/dashboard/components/StatCard";
import { CalendarClock } from "lucide-react";
import { ShieldCheck } from "lucide-react";
import { GitBranch } from "lucide-react";
import { Users } from "lucide-react";
import { DoorOpen } from "lucide-react";
import { PauseCircle } from "lucide-react";
import React from "react";
import { useMemo } from "react";
import TableSkeleton from "../reuseableComponents/TableSkeleton";
import DataTable from "../reuseableComponents/DataTable";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

const NurseComponent = () => {
  const t = useT("dashboard");
  const tOpd = useT("opd");
  const { lang } = useLocaleFormat();
  const today = new Date();
  const router = useRouter();
  const { user } = useAuth();
  const { data: patientQueue, isLoading, error } = useGetTodaysQueueQuery();

  const totalPatients = patientQueue?.data?.totalPatients || 0;
  const waitingPatients = patientQueue?.data?.waiting || 0;
  const inConsultationPatients = patientQueue?.data?.inConsultation || 0;
  const completedPatients = patientQueue?.data?.completed || 0;
  const roomedPatients = patientQueue?.data?.roomed || 0;
  const onHoldPatients = patientQueue?.data?.onHold || 0;

  const formattedDate = today.toLocaleDateString(dateLocale(lang), {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const tableData = useMemo(
    () =>
      patientQueue?.data?.patients?.map((patient) => ({
        tokenNumber: patient.tokenNumber,
        patientName: patient.patientName,
        visitNumber: patient.visitNumber,
        appointmentTime: patient.appointmentTime,
        checkInTime: patient.checkInTime,
        status: patient.status,
        priority: patient.priority,
        chiefComplaint: patient.chiefComplaint,
        waitTime: formatWaitTime(patient.waitTime, tOpd),
        patientId: patient.patientId,
        visitId: patient.visitId,
        appointmentId: patient.appointmentId,
      })) ?? [],
    [patientQueue, tOpd]
  );

  //   const tableData = []

  const columns = [
    {
      header: t("dashboardComponentsC.nurse.cols.tokenNo"),
      accessor: "tokenNumber",
      sortable: true,
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-lg font-medium `}>
          <bdi># {row.tokenNumber}</bdi>
        </span>
      ),
    },
    {
      header: t("dashboardComponentsC.nurse.cols.patientName"),
      accessor: "patientName",
      sortable: true,
    },
    {
      header: t("dashboardComponentsC.nurse.cols.visitNumber"),
      accessor: "visitNumber",
      sortable: true,
      render: (row) => <bdi>{row.visitNumber}</bdi>,
    },
    {
      header: t("dashboardComponentsC.nurse.cols.appointmentTime"),
      accessor: "appointmentTime",
      sortable: true,
    },
    {
      header: t("dashboardComponentsC.nurse.cols.checkInTime"),
      accessor: "checkInTime",
      sortable: true,
    },
    {
      header: t("dashboardComponentsC.shared.status"),
      accessor: "status",
      sortable: true,
      render: (row) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            row.status === "WAITING"
              ? "bg-yellow-100 text-yellow-700"
              : row.status === "IN_CONSULTATION"
              ? "bg-blue-100 text-blue-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {t(`dashboardComponentsC.nurse.status.${keySlug(row.status)}`, {
            defaultValue: row.status,
          })}
        </span>
      ),
    },
    {
      header: t("dashboardComponentsC.nurse.cols.priority"),
      accessor: "priority",
      render: (row) =>
        row.priority
          ? t(`dashboardComponentsC.nurse.priority.${keySlug(row.priority)}`, {
              defaultValue: row.priority,
            })
          : row.priority,
    },
    {
      header: t("dashboardComponentsC.nurse.cols.waitTime"),
      accessor: "waitTime",
      sortable: true,
      render: (row) => <span className="py-2">{row.waitTime}</span>,
    },
  ];

  return (
    <div className="w-full P-2 md:p-4">
      <h1 className="text-md text-gray-500">{formattedDate}</h1>
      <p className="text-3xl font-medium text-gray-700">
        {t("dashboardComponentsC.nurse.welcome", {
          name: user?.userData?.user?.firstname ?? t("dashboardComponentsC.nurse.defaultName"),
        })}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
        <StatCard
          icon={Users}
          iconBg="bg-blue-500"
          borderColor="bg-blue-500"
          label={t("dashboardComponentsC.nurse.stats.total")}
          value={totalPatients}
        />

        <StatCard
          icon={CalendarClock}
          iconBg="bg-green-500"
          borderColor="bg-green-500"
          label={t("dashboardComponentsC.nurse.stats.waiting")}
          value={waitingPatients}
        />

        <StatCard
          icon={GitBranch}
          iconBg="bg-orange-500"
          borderColor="bg-orange-500"
          label={t("dashboardComponentsC.nurse.stats.inConsultation")}
          value={inConsultationPatients}
        />

        <StatCard
          icon={ShieldCheck}
          iconBg="bg-lime-500"
          borderColor="bg-lime-500"
          label={t("dashboardComponentsC.nurse.stats.completed")}
          value={completedPatients}
        />

        <StatCard
          icon={DoorOpen}
          iconBg="bg-purple-500"
          borderColor="bg-purple-500"
          label={t("dashboardComponentsC.nurse.stats.roomed")}
          value={roomedPatients}
        />

        <StatCard
          icon={PauseCircle}
          iconBg="bg-amber-500"
          borderColor="bg-amber-500"
          label={t("dashboardComponentsC.nurse.stats.onHold")}
          value={onHoldPatients}
        />
      </div>

      <div className="mt-6 grid grid-cols-6 gap-4">
        <div className="col-span-4 bg-white p-4 rounded-md border border-gray-200 min-h-125">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-700">
              {t("dashboardComponentsC.nurse.todaysQueue")}
            </h2>
            <Button
              variant="danger"
              onClick={() => router.push("/dashboard/patient-queue")}
            >
              {t("dashboardComponentsC.shared.viewAll")}
            </Button>
          </div>
          <div className="bg-white border border-gray-200 rounded-md mt-4">
            {isLoading ? (
              <TableSkeleton rowsPerPage={5} />
            ) : (
              <DataTable
                columns={columns}
                data={tableData}
                cardShow={true}
                pageName="patient queue"
                showSearchAndFilter={false}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NurseComponent;
