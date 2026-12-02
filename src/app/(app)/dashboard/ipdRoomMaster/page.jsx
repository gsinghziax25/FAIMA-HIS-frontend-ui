"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import Select from "@/components/ui/Select";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import {
  useGetWardsQuery,
  useGetRoomsQuery,
  useGetRoomsByWardQuery,
} from "@/features/api/ipdApi";
import { GiExitDoor } from "react-icons/gi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getRoomTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const IpdRoomMasterPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const columns = useMemo(() => getRoomTable(router, t), [router, t]);
  const [selectedWardId, setSelectedWardId] = useState("");

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  // Large page size — this query feeds the Ward filter dropdown AND the
  // wardId -> wardName lookup below (the Room DTO only carries wardId).
  const { data: wardsData } = useGetWardsQuery({
    pageNumber: 1,
    pageSize: 200,
  });
  const wardOptions = wardsData?.data ?? [];
  const wardNameById = useMemo(
    () => new Map(wardOptions.map((w) => [w.id, w.wardName])),
    [wardOptions]
  );

  const { data: roomsByWard, isLoading: roomsByWardLoading } =
    useGetRoomsByWardQuery(selectedWardId, {
      skip: !selectedWardId,
      refetchOnMountOrArgChange: true,
    });
  const { data: allRooms, isLoading: allRoomsLoading } = useGetRoomsQuery(
    searchPagination,
    {
      skip: Boolean(selectedWardId),
      refetchOnMountOrArgChange: true,
    }
  );

  const rooms = selectedWardId ? roomsByWard : allRooms;
  const roomsLoading = selectedWardId ? roomsByWardLoading : allRoomsLoading;

  const tableData = useMemo(
    () =>
      rooms?.data?.map((room) => ({
        id: room.id,
        roomCode: room.roomCode,
        roomName: room.roomName,
        wardId: room.wardId,
        wardName: wardNameById.get(room.wardId) ?? "-",
        roomType: room.roomType,
        isActive: room.isActive,
      })) ?? [],
    [rooms, wardNameById]
  );

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between flex-wrap">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("roomMaster.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/ipdRoomMaster/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("roomMaster.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
              {t("roomMaster.list.exit")}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <label className="text-sm text-gray-600 whitespace-nowrap">
            {t("roomMaster.list.filterByWard")}
          </label>
          <div className="w-[220px] shrink-0">
            <Select
              value={selectedWardId}
              onChange={(value) => setSelectedWardId(value || "")}
              options={[
                { value: "", label: t("roomMaster.list.allWards") },
                ...wardOptions
                  .filter((item) => item?.isActive === true)
                  .map((item) => ({
                    value: item.id,
                    label: `${item.wardCode} - ${item.wardName}`,
                  })),
              ]}
              placeholder={t("roomMaster.list.allWards")}
            />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("roomMaster.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={selectedWardId ? false : getPaginationProps(allRooms)}
            loading={roomsLoading}
          />
        </div>
      </div>
    </>
  );
};

export default IpdRoomMasterPage;
