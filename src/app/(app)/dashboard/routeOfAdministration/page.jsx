"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetRouteOfAdministrationMasterQuery } from "@/features/api/opdMasterApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getRouteOfAdministrationTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const RouteOfAdministrationListingPage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const columns = useMemo(() => getRouteOfAdministrationTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: RouteOfAdministrationMaster,
    isLoading,
    isError,
  } = useGetRouteOfAdministrationMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      RouteOfAdministrationMaster?.data?.map(
        (RouteOfAdministrationMaster, index) => ({
          id: RouteOfAdministrationMaster.id,
          code: RouteOfAdministrationMaster.code,
          name: RouteOfAdministrationMaster.name,
          abbreviation: RouteOfAdministrationMaster.abbreviation,
          isActive: RouteOfAdministrationMaster.isActive,
          isDelete: RouteOfAdministrationMaster.isDelete,
          createdOn: RouteOfAdministrationMaster.createdOn,
        })
      ) ?? [],
    [RouteOfAdministrationMaster]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("routeOfAdministration.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/routeOfAdministration/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("routeOfAdministration.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("routeOfAdministration.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {isLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("routeOfAdministration.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(RouteOfAdministrationMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};
export default RouteOfAdministrationListingPage;
