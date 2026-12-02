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
  useGetBedsQuery,
  useGetBedsByRoomQuery,
  useMarkBedReadyMutation,
} from "@/features/api/ipdApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
import { getBedTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const IpdBedMasterPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const [markBedReady] = useMarkBedReadyMutation();

  // Minimal single-action recovery for a bed stuck in "Cleaning" post-
  // discharge — no confirmation step, matching the "keep this minimal, no
  // separate housekeeping workflow" scope for this button.
  const handleMarkReady = async (row) => {
    try {
      const result = await markBedReady(row.id);
      if (result?.error) {
        handleApiError(result?.error?.data?.message || result?.error);
        return;
      }
      handleApiSuccess(t("bedMaster.messages.markedReady"));
    } catch (error) {
      handleApiError(error);
    }
  };

  const columns = getBedTable(router, handleMarkReady, t);
  const [selectedWardId, setSelectedWardId] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("");

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  // Large page size — these feed filter dropdowns AND the roomId -> {roomName,
  // wardId} / wardId -> wardName lookups below (the Bed DTO only carries roomId).
  const { data: wardsData } = useGetWardsQuery({
    pageNumber: 1,
    pageSize: 200,
  });
  const wardOptions = wardsData?.data ?? [];
  const wardNameById = useMemo(
    () => new Map(wardOptions.map((w) => [w.id, w.wardName])),
    [wardOptions]
  );

  const { data: roomsByWard } = useGetRoomsByWardQuery(selectedWardId, {
    skip: !selectedWardId,
  });
  const roomOptions = roomsByWard?.data ?? [];

  const { data: allRoomsData } = useGetRoomsQuery({
    pageNumber: 1,
    pageSize: 500,
  });
  const roomById = useMemo(
    () => new Map((allRoomsData?.data ?? []).map((r) => [r.id, r])),
    [allRoomsData]
  );

  const handleWardChange = (wardId) => {
    setSelectedWardId(wardId);
    setSelectedRoomId(""); // room choice no longer valid once the ward changes
  };

  const { data: bedsByRoom, isLoading: bedsByRoomLoading } =
    useGetBedsByRoomQuery(selectedRoomId, {
      skip: !selectedRoomId,
      refetchOnMountOrArgChange: true,
    });
  const { data: allBeds, isLoading: allBedsLoading } = useGetBedsQuery(
    searchPagination,
    {
      skip: Boolean(selectedRoomId),
      refetchOnMountOrArgChange: true,
    }
  );

  const beds = selectedRoomId ? bedsByRoom : allBeds;
  const bedsLoading = selectedRoomId ? bedsByRoomLoading : allBedsLoading;

  const tableData = useMemo(
    () =>
      beds?.data?.map((bed) => {
        const room = roomById.get(bed.roomId);
        return {
          id: bed.id,
          bedCode: bed.bedCode,
          roomId: bed.roomId,
          roomName: room?.roomName ?? "-",
          wardName: room ? wardNameById.get(room.wardId) ?? "-" : "-",
          bedType: bed.bedType,
          status: bed.status,
          dailyRate: bed.dailyRate,
          isActive: bed.isActive,
        };
      }) ?? [],
    [beds, roomById, wardNameById]
  );

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between flex-wrap">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("bedMaster.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/ipdBedMaster/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("bedMaster.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
              {t("bedMaster.list.exit")}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <label className="text-sm text-gray-600 whitespace-nowrap">
            {t("bedMaster.list.filterByWard")}
          </label>
          <div className="w-[220px] shrink-0">
            <Select
              value={selectedWardId}
              onChange={(value) => handleWardChange(value || "")}
              options={[
                { value: "", label: t("bedMaster.list.allWards") },
                ...wardOptions
                  .filter((item) => item?.isActive === true)
                  .map((item) => ({
                    value: item.id,
                    label: `${item.wardCode} - ${item.wardName}`,
                  })),
              ]}
              placeholder={t("bedMaster.list.allWards")}
            />
          </div>

          <label className="text-sm text-gray-600 whitespace-nowrap ms-2">
            {t("bedMaster.list.filterByRoom")}
          </label>
          <div className="w-[220px] shrink-0">
            <Select
              value={selectedRoomId}
              onChange={(value) => setSelectedRoomId(value || "")}
              disabled={!selectedWardId}
              options={[
                { value: "", label: t("bedMaster.list.allRooms") },
                ...roomOptions
                  .filter((item) => item?.isActive === true)
                  .map((item) => ({
                    value: item.id,
                    label: `${item.roomCode} - ${item.roomName}`,
                  })),
              ]}
              placeholder={t("bedMaster.list.allRooms")}
            />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {bedsLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("bedMaster.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={selectedRoomId ? false : getPaginationProps(allBeds)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default IpdBedMasterPage;
