"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useGetRoomMasterQuery } from "@/features/api/opdMasterApi";
import { getRoomMasterTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const OpdRoomMasterPage = () => {
  const t = useT("opd");
  const router = useRouter();
  const columns = useMemo(() => getRoomMasterTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: roomsData, isLoading } = useGetRoomMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      roomsData?.data?.map((room) => ({
        id: room.id,
        roomNumber: room.roomNumber,
        roomName: room.roomName,
        departmentId: room.departmentId,
        departmentName: room.departmentName,
        isActive: room.isActive,
      })) ?? [],
    [roomsData]
  );

  return (
    <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("roomMaster.list.title")}
        </h1>
        <div className="flex items-center gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/opdRoomMaster/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("roomMaster.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("roomMaster.list.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        <DataTable
          columns={columns}
          data={tableData}
          cardShow={true}
          pageName={t("roomMaster.list.tableName")}
          onSearchChange={handleSearchChange}
          pagination={getPaginationProps(roomsData)}
          loading={isLoading}
        />
      </div>
    </div>
  );
};

export default OpdRoomMasterPage;
