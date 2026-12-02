"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useGetAppointmentTypeMasterQuery } from "@/features/api/opdMasterApi";
import { getAppointmentTypeTableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const AppointmentTypeListingPage = () => {
  const router = useRouter();
  const t = useT("appointment");
  const { date: dateLoc } = useLocaleFormat();
  const columns = useMemo(
    () => getAppointmentTypeTableColumns(router, t),
    [router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: appointmentTypeCreationMaster } =
    useGetAppointmentTypeMasterQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const formatDateTime = (value) => {
    if (!value) return "-";
    return new Date(value).toLocaleString(dateLoc, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const tableData = useMemo(
    () =>
      appointmentTypeCreationMaster?.data?.map((appointmentType, index) => ({
        code: appointmentType.code,
        id: appointmentType.id,
        name: appointmentType.name,
        colorCode: appointmentType.colorCode,
        defaultDurationMinutes: appointmentType.defaultDurationMinutes,
        isActive: appointmentType.isActive,
        createdOn: formatDateTime(appointmentType.createdOn),
      })) ?? [],
    [appointmentTypeCreationMaster, dateLoc]
  );

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-gray-700 font-bold uppercase tracking-wide">
            {t("appointmentType.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/appointmentTypeCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("appointmentType.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5" />{" "}
              {t("appointmentType.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {false ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName="AppointmentType"
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(appointmentTypeCreationMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default AppointmentTypeListingPage;
