"use client";

import { UserCheck } from "lucide-react";
import DataTable from "../reuseableComponents/DataTable";
import {
  useCallPatientMutation,
  useGetDoctorDashboardDataQuery,
  useGetProviderIdInQueueQuery,
  useGetTodayQueueListQuery,
} from "@/features/api/opdWorkflowApi";
import { useGetProviderProfileByUserIdQuery } from "@/features/api/providerProfile";
import { useAuth } from "@/hooks/useAuth";
import {
  appointmentColumns,
  getDashboardCards,
  queueColumns,
  tasks,
} from "./constants";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

export default function DoctorComponent() {
  const router = useRouter();
  const t = useT("dashboard");
  const { lang } = useLocaleFormat();
  const [postCallPatient, { isLoading: isUpdating }] = useCallPatientMutation();
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [roomNumber, setRoomNumber] = useState("");
  const [providerNameInput, setProviderNameInput] = useState("");
  const [appointmentId, setAppointmentId] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const { user } = useAuth();
  const userId = user?.userData?.user?.id;

  const { data: getProviderId } = useGetProviderIdInQueueQuery(appointmentId, {
    skip: !appointmentId,
  });

  // Doctors are scoped to their own queue via their provider profile
  const { data: providerProfileResponse } = useGetProviderProfileByUserIdQuery(
    userId,
    { skip: !userId }
  );
  const providerProfile =
    providerProfileResponse?.data ?? providerProfileResponse;
  const providerMasterId =
    providerProfile?.providerMasterId ?? providerProfile?.providerId ?? null;

  const { data: providerdashboardResponse } = useGetDoctorDashboardDataQuery(
    userId,
    {
      skip: !userId,
    }
  );

  const { data: todayQueueResponse } = useGetTodayQueueListQuery(
    providerMasterId ?? undefined,
    {
      skip: !userId,
      pollingInterval: 30000,
    }
  );

  const todayQueueTableData = useMemo(
    () =>
      (todayQueueResponse?.data?.patients || []).map((item) => ({
        ...item,
        tokenNumber: item?.tokenNumber,
        patientName: item?.patientName,
        checkInTime: item?.checkInTime,
        status: item?.status,
        priority: item?.priority,
        chiefComplaint: item?.chiefComplaint,
        waitTime: item?.waitTime,
        visitNumber: item?.visitNumber,
        appointmentTime: item?.appointmentTime,
        appointmentId: item?.appointmentId,
        patientId: item?.patientId,
        visitId: item?.visitId,
      })),
    [todayQueueResponse?.data?.patients]
  );

  const visibleTodayQueueData = useMemo(
    () => todayQueueTableData.slice(0, 5),
    [todayQueueTableData]
  );

  const dashboardData = todayQueueResponse?.data ?? {};
  const todayStats = dashboardData.todayStats ?? {};
  const performanceMetrics = dashboardData.performanceMetrics ?? {};
  const currentQueue = dashboardData.currentQueue ?? [];
  const upcomingAppointments = dashboardData.upcomingAppointments ?? [];
  const pendingTasks = dashboardData.pendingTasks ?? [];

  const dashboardCards = getDashboardCards(todayStats);

  useEffect(() => {
    const defaultName =
      dashboardData.providerName ??
      user?.userData?.user?.firstname ??
      user?.userData?.user?.name ??
      user?.userData?.user?.userName ??
      "";
    setProviderNameInput(defaultName);
  }, [dashboardData.providerName, user]);

  const handleSaveRoom = async () => {
    const payload = {
      providerId: getProviderId?.[0]?.providerId,
      roomNumber,
    };

    try {
      const response = await postCallPatient(payload).unwrap();

      console.log(response?.data, "response");

      setIsCallModalOpen(false);

      router.push(
        `/dashboard/opdDoctor/add?patientData=${encodeURIComponent(
          JSON.stringify(response?.data)
        )}`
      );
    } catch (error) {
      console.error("Failed to call patient:", error);
    }
  };
  const columnsWithCall = useMemo(() => {
    return queueColumns.map((col) => {
      // The Call column is the one with a custom render on the token accessor; matching
      // on the (possibly translated) header text would be fragile.
      if (
        col.header === "Call" ||
        (col.accessor === "tokenNumber" && typeof col.render === "function")
      ) {
        return {
          ...col,
          render: (row) => {
            console.log(row, "row?");
            return (
              <>
                {row?.status === "WAITING" ? (
                  <button
                    onClick={() => {
                      setSelectedRow(row);
                      setRoomNumber(row?.roomNumber ?? "");

                      // set visit id
                      setAppointmentId(row?.appointmentId ?? "");

                      // set provider name
                      setProviderNameInput(
                        dashboardData?.providerName ??
                          user?.userData?.user?.firstname ??
                          user?.userData?.user?.name ??
                          user?.userData?.user?.userName ??
                          ""
                      );

                      setIsCallModalOpen(true);
                    }}
                    className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700"
                  >
                    {t("dashboardComponentsB.doctor.queue.call")}
                  </button>
                ) : (
                  <button className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700">
                    {t("dashboardComponentsB.doctor.queue.done")}
                  </button>
                )}
              </>
            );
          },
        };
      }
      return col;
    });
  }, [queueColumns, t]);

  return (
    <div className="min-h-screen bg-[#f5f6f8] p-4 md:p-6">
      <div className="mb-7">
        <p className="text-xs font-medium text-[#41627f]">
          {dashboardData.date
            ? new Date(dashboardData.date).toLocaleDateString(dateLocale(lang), {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : t("dashboardComponentsB.doctor.dashboard")}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-normal text-[#13263c] md:text-[32px]">
          {t("dashboardComponentsB.doctor.welcomeBack")}{" "}
          <span className="font-semibold">
            {dashboardData.providerName ?? t("dashboardComponentsB.doctor.doctorFallback")}
          </span>
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardCards.slice(0, 4).map((item) => (
          <StatCard key={item.title} item={item} />
        ))}
      </div>

      <div className="mt-7 grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardCards.slice(4).map((item) => (
          <StatCard key={item.title} item={item} />
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-7 xl:flex-row xl:items-start">
        <section className="w-full min-h-0 overflow-hidden rounded-xl bg-white shadow-[0_8px_22px_rgba(15,23,42,0.18)] xl:flex-[1.75]">
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-end gap-1.5">
              <h2 className="text-xl font-bold text-[#13263c]">
                {t("dashboardComponentsB.doctor.queue.title")}
              </h2>
              <span className="pb-0.5 text-xs text-gray-500">
                {t("dashboardComponentsB.doctor.queue.autoRefresh", { seconds: 60 })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push("/dashboard/todayQueue")}
                className="rounded bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700"
              >
                {t("dashboardComponentsB.doctor.queue.viewAll")}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <DataTable
              height="auto"
              columns={columnsWithCall}
              data={visibleTodayQueueData}
              showSearchAndFilter={false}
            />
          </div>
        </section>

        <div className="w-full space-y-7 xl:flex-[1]">
          <section className="overflow-hidden rounded-xl bg-white shadow-[0_8px_22px_rgba(15,23,42,0.18)]">
            <div className="px-5 py-4">
              <h2 className="text-xl font-bold text-[#13263c]">
                {t("dashboardComponentsB.doctor.upcomingAppointments")}
              </h2>
            </div>

            <DataTable
              height="auto"
              columns={appointmentColumns}
              data={upcomingAppointments}
              showSearchAndFilter={false}
            />
          </section>

          <section className="rounded-xl bg-white p-5 shadow-[0_8px_22px_rgba(15,23,42,0.18)]">
            <h2 className="text-xl font-bold text-[#13263c]">
              {t("dashboardComponentsB.doctor.pendingTasks.title")}
            </h2>
            <div className="mt-6 space-y-3">
              {(pendingTasks.length > 0 ? pendingTasks : tasks).map(
                (task, index) => {
                  const Icon = task.icon ?? UserCheck;
                  return (
                    <div
                      key={task.taskId ?? task.id ?? task.title ?? index}
                      className="flex items-center gap-3 rounded bg-red-50/80 px-4 py-3"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-red-500">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {task.taskName ??
                            task.title ??
                            task.description ??
                            t("dashboardComponentsB.doctor.pendingTasks.task")}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                          {task.status ?? task.meta ?? t("dashboardComponentsB.doctor.pendingTasks.pending")}
                        </p>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </section>
        </div>
      </div>
      {isCallModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{t("dashboardComponentsB.doctor.callModal.title")}</h2>

            <div className="space-y-2">
              <label className="block text-sm font-medium">
                {t("dashboardComponentsB.doctor.callModal.providerName")}
              </label>
              <input
                type="text"
                value={providerNameInput}
                onChange={(e) => setProviderNameInput(e.target.value)}
                placeholder={t("dashboardComponentsB.doctor.callModal.providerPlaceholder")}
                className="w-full border rounded-md px-3 py-2"
              />
              <div className="h-2" />
              <label className="block text-sm font-medium">
                {t("dashboardComponentsB.doctor.callModal.room")}
              </label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder={t("dashboardComponentsB.doctor.callModal.roomPlaceholder")}
                className="w-full border rounded-md px-3 py-2"
              />
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setIsCallModalOpen(false)}
                className="px-4 py-2 border rounded-md"
              >
                {t("common.cancel")}
              </button>

              <button
                onClick={handleSaveRoom}
                className="px-4 py-2 bg-red-600 text-white rounded-md"
              >
                {t("common.save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div
      className={`flex min-h-[96px] items-center justify-between rounded-xl border-e-4 ${item.border} bg-white px-5 shadow-[0_7px_18px_rgba(15,23,42,0.13)]`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-full ${item.color} text-white`}
        >
          <Icon className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500">{item.title}</p>
          <p className="mt-1 text-xl font-bold text-[#13263c]">{item.value}</p>
        </div>
      </div>
    </div>
  );
}
