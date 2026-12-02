"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetTheatresQuery } from "@/features/api/otApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getTheatreTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const OtTheatreMasterPage = () => {
  const t = useT("ot");
  const router = useRouter();
  const columns = useMemo(() => getTheatreTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: theatres, isLoading: theatresLoading } = useGetTheatresQuery(
    searchPagination,
    { refetchOnMountOrArgChange: true }
  );

  const tableData = useMemo(
    () =>
      theatres?.data?.map((theatre) => ({
        id: theatre.id,
        theatreCode: theatre.theatreCode,
        theatreName: theatre.theatreName,
        theatreType: theatre.theatreType,
        floor: theatre.floor,
        building: theatre.building,
        status: theatre.status,
        isActive: theatre.isActive,
      })) ?? [],
    [theatres]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("theatreMaster.list.title")}
        </h1>
        <div className="flex items-center gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/otTheatreMaster/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("theatreMaster.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("theatreMaster.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        {theatresLoading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("theatreMaster.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(theatres)}
          />
        )}
      </div>
    </div>
  );
};

export default OtTheatreMasterPage;
