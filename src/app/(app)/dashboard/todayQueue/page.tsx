"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { useAuth } from "@/hooks/useAuth";
import {
  useCallPatientMutation,
  useGetDoctorDashboardDataQuery,
  useGetProviderIdInQueueQuery,
  useGetTodayQueueListQuery,
} from "@/features/api/opdWorkflowApi";
import { useGetProviderProfileByUserIdQuery } from "@/features/api/providerProfile";
import { queueColumns } from "@/components/dashboardComponents/constants";

const TodayQueue = () => {
  const t: any = useT("dashboard");
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.userData?.user?.id;
  const userRole = user?.userData?.user?.role

  const isAdmin = userRole === "Back Office" || "Admin"

  const [postCallPatient] = useCallPatientMutation();
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [roomNumber, setRoomNumber] = useState("");
  const [providerNameInput, setProviderNameInput] = useState("");
  const [appointmentId, setAppointmentId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [filteredQueueData, setFilteredQueueData] = useState<any[]>([]);

  const { data: getProviderId } = useGetProviderIdInQueueQuery(appointmentId, {
    skip: !appointmentId,
  });

  // Resolve the logged-in user's provider identity; doctors see their own
  // queue, non-clinical roles (no provider profile) see the whole entity.
  const { data: providerProfileResponse } = useGetProviderProfileByUserIdQuery(
    userId,
    { skip: !userId }
  );
  const providerProfile = providerProfileResponse?.data ?? providerProfileResponse;
  const providerId =
    providerProfile?.providerMasterId ?? providerProfile?.providerId ?? null;

  const { data: todayQueueResponse } = useGetTodayQueueListQuery(
    isAdmin ? undefined : providerId ?? undefined,
    {
      pollingInterval: 30000,
      skipPollingIfUnfocused: true,
    }
  );

  const todayQueueTableData = useMemo(
    () =>
      (todayQueueResponse?.data?.patients || []).map((item) => ({
        tokenNumber: item?.tokenNumber,
        patientName: item?.patientName,
        patientNameArabic: item?.patientNameArabic,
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
        roomNumber: item?.roomNumber,
      })),
    [todayQueueResponse?.data?.patients]
  );

  const dashboardData = todayQueueResponse?.data ?? {};

  useEffect(() => {
    setFilteredQueueData(todayQueueTableData);
    setCurrentPage(1);
  }, [todayQueueTableData]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredQueueData.length / rowsPerPage)
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * rowsPerPage;
  const paginatedQueueData = filteredQueueData.slice(
    startIndex,
    startIndex + rowsPerPage
  );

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
      // The "Call" column is the only one that pairs tokenNumber with a custom renderer
      const isCallColumn = col.accessor === "tokenNumber" && !!col.render;
      const slug = keySlug(col.header);
      const header = slug
        ? t(`todayQueue.columns.${slug}`, { defaultValue: col.header })
        : col.header;
      if (!isCallColumn) return { ...col, header };

      return {
        ...col,
        header,
        render: (row) =>
          row?.status === "WAITING" ? (
            <button
              onClick={() => {
                setRoomNumber(row?.roomNumber ?? "");
                setAppointmentId(row?.appointmentId ?? "");
                setProviderNameInput(
                  dashboardData?.providerName ??
                    user?.userData?.user?.firstname ??
                    user?.userData?.user?.name ??
                    user?.userData?.user?.userName ??
                    ""
                );
                setIsCallModalOpen(true);
              }}
              className="rounded-md bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
            >
              {t("todayQueue.call")}
            </button>
          ) : (
            <button className="rounded-md bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700">
              {t("todayQueue.done")}
            </button>
          ),
      };
    });
  }, [dashboardData?.providerName, user, t]);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="mt-5 grid grid-cols-1">
        <div className="flex flex-col md:flex-row justify-between items-center gap-3">
          <h1 className="text-2xl font-semibold text-gray-700">
            {t("todayQueue.title")}
          </h1>
        </div>

        <div className="mt-4 bg-white border border-gray-200 rounded-md p-4">
          <DataTable
            height="auto"
            columns={columnsWithCall}
            data={todayQueueTableData}
            paginatedData={paginatedQueueData}
          />
        </div>

        <div className="mt-8">
          <div className="flex gap-3 justify-between items-center mt-5 flex-col lg:flex-row">
            <div className="text-sm">
              <Trans
                t={t}
                i18nKey="todayQueue.showing"
                values={{
                  range: `${
                    filteredQueueData.length === 0 ? 0 : startIndex + 1
                  }-${Math.min(
                    startIndex + rowsPerPage,
                    filteredQueueData.length
                  )}`,
                  total: filteredQueueData.length,
                }}
                components={{ strong: <strong /> }}
              />
            </div>

            <div className="flex gap-5 justify-between items-center flex-col lg:flex-row">
              <div className="w-28 flex items-center gap-2">
                <span className="text-sm text-gray-700">
                  {t("todayQueue.rows")}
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
                  placeholder={t("todayQueue.rowsPerPage")}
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

      {isCallModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">
              {t("todayQueue.modal.title")}
            </h2>

            <div className="space-y-2">
              <label className="block text-sm font-medium">
                {t("todayQueue.modal.providerName")}
              </label>
              <input
                type="text"
                value={providerNameInput}
                onChange={(e) => setProviderNameInput(e.target.value)}
                placeholder={t("todayQueue.modal.providerPlaceholder")}
                className="w-full rounded-md border px-3 py-2"
              />
              <div className="h-2" />
              <label className="block text-sm font-medium">
                {t("todayQueue.modal.room")}
              </label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder={t("todayQueue.modal.roomPlaceholder")}
                className="w-full rounded-md border px-3 py-2"
              />
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setIsCallModalOpen(false)}
                className="rounded-md border px-4 py-2"
              >
                {t("common.cancel")}
              </button>

              <button
                onClick={handleSaveRoom}
                className="rounded-md bg-red-600 px-4 py-2 text-white"
              >
                {t("common.save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TodayQueue;
