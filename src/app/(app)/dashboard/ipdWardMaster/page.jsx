"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetWardsQuery } from "@/features/api/ipdApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getWardTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const IpdWardMasterPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const columns = useMemo(() => getWardTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: wards,
    isLoading: wardsLoading,
  } = useGetWardsQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      wards?.data?.map((ward) => ({
        id: ward.id,
        wardCode: ward.wardCode,
        wardName: ward.wardName,
        wardType: ward.wardType,
        floor: ward.floor,
        building: ward.building,
        isActive: ward.isActive,
      })) ?? [],
    [wards]
  );

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("wardMaster.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/ipdWardMaster/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("wardMaster.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("wardMaster.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {wardsLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("wardMaster.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(wards)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default IpdWardMasterPage;
